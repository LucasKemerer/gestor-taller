import { createHmac, timingSafeEqual } from "node:crypto";
import type { CookieOptions } from "express";
import { env } from "../config/env";

export const SESSION_COOKIE_NAME = "gt_session";

const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/;

export interface SessionPayload {
  sub: number;
  iat: number;
  exp: number;
  pv: string;
}

function esEnteroPositivoSeguro(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor > 0;
}

function firmar(data: string): string {
  return createHmac("sha256", env.AUTH_SECRET).update(data).digest("base64url");
}

function textosIgualesSeguro(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function createPasswordVersion(passwordHash: string): string {
  return firmar(`pv:${passwordHash}`).slice(0, 16);
}

export function verifyPasswordVersion(
  passwordHash: string,
  version: string,
): boolean {
  const expected = createPasswordVersion(passwordHash);
  return textosIgualesSeguro(version, expected);
}

export function signSessionToken(
  usuarioId: number,
  passwordHash: string,
): string {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + env.SESSION_TTL_HOURS * 3600;
  const payload: SessionPayload = {
    sub: usuarioId,
    iat,
    exp,
    pv: createPasswordVersion(passwordHash),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = firmar(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const partes = token.split(".");
  if (partes.length !== 2) return null;

  const [payloadB64, signatureB64] = partes;
  if (
    !payloadB64 ||
    !signatureB64 ||
    !BASE64URL_REGEX.test(payloadB64) ||
    !BASE64URL_REGEX.test(signatureB64)
  ) {
    return null;
  }

  const expectedSignature = firmar(payloadB64);
  if (!textosIgualesSeguro(signatureB64, expectedSignature)) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;

  const candidate = parsed as Record<string, unknown>;
  if (
    !esEnteroPositivoSeguro(candidate.sub) ||
    !esEnteroPositivoSeguro(candidate.iat) ||
    !esEnteroPositivoSeguro(candidate.exp) ||
    typeof candidate.pv !== "string" ||
    candidate.pv.length === 0
  ) {
    return null;
  }

  const ahora = Math.floor(Date.now() / 1000);
  if (ahora >= candidate.exp) {
    return null;
  }

  return {
    sub: candidate.sub,
    iat: candidate.iat,
    exp: candidate.exp,
    pv: candidate.pv,
  };
}

export function getSessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: env.SESSION_TTL_HOURS * 3600 * 1000,
  };
}

export function getClearSessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  };
}
