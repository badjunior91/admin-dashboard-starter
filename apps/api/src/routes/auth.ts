import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import type { Response } from "express";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { env, isProduction } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { requireSameOrigin } from "../middleware/csrf.js";
import { prisma } from "../lib/prisma.js";
import { createOpaqueToken, hashToken } from "../utils/crypto.js";
import { isValidGreekPhone, normalizeIdentifier } from "../utils/identifier.js";
import { signAccessToken } from "../utils/jwt.js";

const router = Router();
const refreshCookieName = "rt";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false
});

function setRefreshCookie(res: Response, token: string) {
  res.cookie(refreshCookieName, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api/auth",
    maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(refreshCookieName, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api/auth"
  });
}

function publicUser(user: {
  id: string;
  email: string;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string;
}) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role
  };
}

async function issueRefreshToken(
  client: Prisma.TransactionClient | typeof prisma,
  userId: string,
  replacesId?: string
) {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

  if (replacesId) {
    const updated = await client.refreshToken.updateMany({
      where: { id: replacesId, revokedAt: null },
      data: { revokedAt: new Date() }
    });

    if (updated.count !== 1) {
      await client.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() }
      });
      return null;
    }
  }

  const refresh = await client.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt
    }
  });

  if (replacesId) {
    await client.refreshToken.update({
      where: { id: replacesId },
      data: { replacedById: refresh.id }
    });
  }

  return token;
}

const loginSchema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(1)
});

router.post("/login", requireSameOrigin, authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: "VALIDATION_ERROR" });
    return;
  }

  const identifier = normalizeIdentifier(parsed.data.identifier);
  if (identifier.type === "phone" && !isValidGreekPhone(identifier.value)) {
    res.status(400).json({ code: "INVALID_PHONE" });
    return;
  }

  const user = await prisma.user.findFirst({
    where: identifier.type === "email" ? { email: identifier.value } : { phone: identifier.value }
  });

  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    res.status(401).json({ code: "INVALID_CREDENTIALS" });
    return;
  }

  await prisma.refreshToken.updateMany({
    where: { userId: user.id, revokedAt: null, expiresAt: { lt: new Date() } },
    data: { revokedAt: new Date() }
  });

  const refreshToken = await issueRefreshToken(prisma, user.id);
  if (!refreshToken) {
    res.status(500).json({ code: "UNKNOWN" });
    return;
  }
  setRefreshCookie(res, refreshToken);
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    tokenVersion: user.tokenVersion
  });

  res.json({ accessToken, user: publicUser(user) });
});

router.post("/refresh", requireSameOrigin, async (req, res) => {
  const token = req.cookies?.[refreshCookieName];
  if (!token) {
    res.status(401).json({ code: "SESSION_EXPIRED" });
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    const refresh = await tx.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true }
    });

    if (!refresh) {
      return { ok: false as const };
    }

    if (refresh.revokedAt) {
      await tx.refreshToken.updateMany({
        where: { userId: refresh.userId, revokedAt: null },
        data: { revokedAt: new Date() }
      });
      return { ok: false as const };
    }

    if (refresh.expiresAt <= new Date()) {
      await tx.refreshToken.update({
        where: { id: refresh.id },
        data: { revokedAt: new Date() }
      });
      return { ok: false as const };
    }

    const nextRefreshToken = await issueRefreshToken(tx, refresh.userId, refresh.id);
    if (!nextRefreshToken) {
      return { ok: false as const };
    }

    const accessToken = signAccessToken({
      sub: refresh.user.id,
      role: refresh.user.role,
      tokenVersion: refresh.user.tokenVersion
    });

    return { ok: true as const, accessToken, refreshToken: nextRefreshToken, user: publicUser(refresh.user) };
  });

  if (!result.ok) {
    clearRefreshCookie(res);
    res.status(401).json({ code: "SESSION_EXPIRED" });
    return;
  }

  setRefreshCookie(res, result.refreshToken);
  res.json({ accessToken: result.accessToken, user: result.user });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  res.json({ user: publicUser(user) });
});

router.post("/logout", requireSameOrigin, async (req, res) => {
  const token = req.cookies?.[refreshCookieName];
  if (token) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }
  clearRefreshCookie(res);
  res.json({ ok: true });
});

const forgotSchema = z.object({
  identifier: z.string().min(1)
});

router.post("/forgot-password", requireSameOrigin, authLimiter, async (req, res) => {
  const parsed = forgotSchema.safeParse(req.body);
  if (parsed.success) {
    const identifier = normalizeIdentifier(parsed.data.identifier);
    const user = await prisma.user.findFirst({
      where: identifier.type === "email" ? { email: identifier.value } : { phone: identifier.value }
    });

    if (user) {
      const token = createOpaqueToken();
      const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_MINUTES * 60 * 1000);
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt
        }
      });

      if (!isProduction) {
        console.info(`Password reset URL: ${env.WEB_ORIGIN}/reset-password?token=${token}`);
      }
    }
  }

  res.json({ ok: true });
});

const resetSchema = z.object({
  token: z.string().min(20),
  password: z.string().min(8)
});

router.post("/reset-password", requireSameOrigin, async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: "VALIDATION_ERROR" });
    return;
  }

  const reset = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) }
  });

  if (!reset || reset.usedAt || reset.expiresAt <= new Date()) {
    res.status(400).json({ code: "INVALID_RESET_TOKEN" });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const resetResult = await prisma.$transaction(async (tx) => {
    const markedUsed = await tx.passwordResetToken.updateMany({
      where: { id: reset.id, usedAt: null },
      data: { usedAt: new Date() }
    });

    if (markedUsed.count !== 1) {
      return false;
    }

    await tx.user.update({
      where: { id: reset.userId },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 }
      }
    });
    await tx.refreshToken.updateMany({
      where: { userId: reset.userId, revokedAt: null },
      data: { revokedAt: new Date() }
    });

    return true;
  });

  if (!resetResult) {
    res.status(400).json({ code: "INVALID_RESET_TOKEN" });
    return;
  }

  res.json({ ok: true });
});

export { router as authRouter };
