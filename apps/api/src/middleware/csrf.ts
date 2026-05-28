import type { NextFunction, Request, Response } from "express";
import { env, isProduction } from "../config/env.js";

export function requireSameOrigin(req: Request, res: Response, next: NextFunction) {
  const requestedWith = req.header("x-requested-with");
  const origin = req.header("origin");
  const referer = req.header("referer");

  if (requestedWith !== "XMLHttpRequest") {
    res.status(403).json({ code: "CSRF_CHECK_FAILED" });
    return;
  }

  if (isProduction) {
    let refererOrigin: string | null = null;
    if (referer) {
      try {
        refererOrigin = new URL(referer).origin;
      } catch {
        refererOrigin = null;
      }
    }

    if ((origin ?? refererOrigin) !== env.WEB_ORIGIN) {
      res.status(403).json({ code: "CSRF_CHECK_FAILED" });
      return;
    }
  }

  next();
}
