import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE = "uwak_session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET!);

export async function createSession() {
  const token = await new SignJWT({ owner: true }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function verifyToken(token?: string) {
  if (!token) return false;
  try { await jwtVerify(token, key()); return true; } catch { return false; }
}
export async function isOwner() { return verifyToken((await cookies()).get(COOKIE)?.value); }
