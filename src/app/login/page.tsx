"use client";
import { useState } from "react";
export default function Login() {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const password = new FormData(e.currentTarget).get("password");
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (r.ok) location.href = "/"; else { setError((await r.json()).error ?? "Sign-in failed."); setBusy(false); }
  }
  return (<main className="login"><form onSubmit={submit}>
    <h1 style={{margin:0}}>UWAK Command Center</h1><p className="mute" style={{margin:0}}>Owner access only.</p>
    <input name="password" type="password" placeholder="Password" autoFocus required autoComplete="current-password" />
    {error && <div className="err" role="alert">{error}</div>}
    <button className="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
  </form></main>);
}
