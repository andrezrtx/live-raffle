import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual, createHash } from "crypto";

export const ADMIN_HEADER = "x-admin-password";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function isValidAdminPassword(candidate: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof candidate !== "string") return false;
  return timingSafeEqual(digest(candidate), digest(expected));
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!process.env.ADMIN_PASSWORD) {
    return res
      .status(503)
      .json({ message: "ADMIN_PASSWORD no está configurada en el servidor" });
  }
  if (!isValidAdminPassword(req.header(ADMIN_HEADER))) {
    return res.status(401).json({ message: "Contraseña de admin incorrecta" });
  }
  next();
}
