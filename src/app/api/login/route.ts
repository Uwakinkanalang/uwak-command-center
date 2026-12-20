import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/session";

const attempts = new Map<string, { n: number; t: number }>(); // basic in-memory throttle
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const a = attempts.get(ip);
  if (a && a.n >= 5 && Date.now() - a.t < 15 * 60_000) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const { password } = await req.json().catch(() => ({ password: "" }));
  const hash = process.env.OWNER_PASSWORD_HASH;
  const ok = typeof password === "string" && hash && (await bcrypt.compare(password, hash));
  if (!ok) { attempts.set(ip, { n: (a?.n ?? 0) + 1, t: Date.now() }); return NextResponse.json({ error: "Incorrect password." }, { status: 401 }); }
  attempts.delete(ip);
  await createSession();
  return NextResponse.json({ ok: true });
}
