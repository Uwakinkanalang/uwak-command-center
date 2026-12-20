"use client";
import { useEffect, useState } from "react";

export function ClockWidget() {
  const [now, setNow] = useState<Date | null>(null); const [h12, setH12] = useState(true);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  if (!now) return null;
  const tz = "Asia/Manila";
  return (<div>
    <div className="clock">{now.toLocaleTimeString("en-PH", { timeZone: tz, hour12: h12 })}</div>
    <div>{now.toLocaleDateString("en-PH", { timeZone: tz, weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
    <div className="mute" style={{ marginBottom: 8 }}>Philippine time (Asia/Manila)</div>
    <button onClick={() => setH12(!h12)}>{h12 ? "Switch to 24-hour" : "Switch to 12-hour"}</button>
  </div>);
}

const COPY: Record<string, [string, string]> = {
  wallet: ["No wallet yet", "Wallets and transactions arrive in Phase 3."],
  reminders: ["No reminders yet", "The reminders module arrives in Phase 3."],
  notes: ["No notes yet", "The notes module arrives in Phase 3."],
  contacts: ["No favorite contacts yet", "The contacts module arrives in Phase 3."],
};
export function Placeholder({ type }: { type: string }) {
  const [a, b] = COPY[type] ?? ["Empty", ""];
  return <div className="empty"><strong>{a}</strong><span>{b}</span></div>;
}
