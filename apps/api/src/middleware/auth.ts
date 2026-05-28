import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { verifyAccessToken } from "../utils/jwt.js";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401).json({ code: "UNAUTHORIZED" });
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user || user.tokenVersion !== payload.tokenVersion) {
      res.status(401).json({ code: "SESSION_EXPIRED" });
      return;
    }

    req.user = {
      id: user.id,
      role: user.role,
      tokenVersion: user.tokenVersion
    };
    next();
  } catch {
    res.status(401).json({ code: "SESSION_EXPIRED" });
  }
}
