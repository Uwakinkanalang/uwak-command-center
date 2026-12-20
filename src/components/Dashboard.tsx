"use client";
import { useEffect, useRef, useState } from "react";
import { Responsive, WidthProvider, type Layouts } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { GripVertical, EyeOff, Eye, Wallet, Bell, StickyNote, Star, Clock, LogOut } from "lucide-react";
import { ClockWidget, Placeholder } from "./widgets";

const Grid = WidthProvider(Responsive);
const ICON: Record<string, any> = { wallet: Wallet, reminders: Bell, notes: StickyNote, contacts: Star, clock: Clock };
type W = { id: string; type: string; title: string; accent?: string | null; hidden: boolean };

const DEFAULT_WIDGETS: W[] = [
  { id: "wallet", type: "wallet", title: "My Wallet Balance", hidden: false },
  { id: "reminders", type: "reminders", title: "Reminders", hidden: false },
  { id: "notes", type: "notes", title: "Notes", hidden: false },
  { id: "contacts", type: "contacts", title: "Favorite Contacts", hidden: false },
  { id: "clock", type: "clock", title: "Time & Date", hidden: false },
];
const L = (i: string, x: number, y: number, w: number, h: number) => ({ i, x, y, w, h, minW: 1, minH: 2 });
const DEFAULT_LAYOUTS: Layouts = {
  lg: [L("clock", 0, 0, 4, 3), L("wallet", 4, 0, 8, 3), L("reminders", 0, 3, 4, 5), L("notes", 4, 3, 4, 5), L("contacts", 8, 3, 4, 5)],
  md: [L("clock", 0, 0, 4, 3), L("wallet", 4, 0, 4, 3), L("reminders", 0, 3, 4, 5), L("notes", 4, 3, 4, 5), L("contacts", 0, 8, 8, 4)],
  sm: [L("clock", 0, 0, 2, 3), L("wallet", 0, 3, 2, 3), L("reminders", 0, 6, 2, 5), L("notes", 0, 11, 2, 5), L("contacts", 0, 16, 2, 4)],
};
const SIZES: Record<string, [number, number]> = { S: [2, 3], M: [4, 4], L: [6, 5], XL: [12, 6] };

export default function Dashboard({ saved, dbError }: { saved: { layouts: any; widgets: W[] } | null; dbError: string }) {
  const merge = (): W[] => DEFAULT_WIDGETS.map((d) => ({ ...d, ...(saved?.widgets.find((s) => s.id === d.id) ?? {}) }));
  const [widgets, setWidgets] = useState<W[]>(merge);
  const [layouts, setLayouts] = useState<Layouts>({ ...DEFAULT_LAYOUTS, ...(saved?.layouts ?? {}) });
  const [editing, setEditing] = useState(false); const [locked, setLocked] = useState(false);
  const [bp, setBp] = useState("lg"); const [msg, setMsg] = useState(dbError); const [busy, setBusy] = useState(false);
  const snap = useRef<{ w: W[]; l: Layouts } | null>(null);

  const start = () => { snap.current = { w: widgets, l: layouts }; setEditing(true); setMsg(""); };
  const cancel = () => { if (snap.current) { setWidgets(snap.current.w); setLayouts(snap.current.l); } setEditing(false); };
  async function save() {
    setBusy(true);
    const r = await fetch("/api/layout", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ layouts, widgets }) });
    setBusy(false);
    if (r.ok) { setEditing(false); setMsg(""); } else setMsg("Could not save layout. Your changes are still on screen; try again.");
  }
  async function reset() {
    if (!window.confirm("Reset the dashboard to the default layout?")) return;
    const r = await fetch("/api/layout", { method: "DELETE" });
    if (r.ok) { setWidgets(DEFAULT_WIDGETS); setLayouts(DEFAULT_LAYOUTS); setEditing(false); } else setMsg("Reset failed.");
  }
  const patch = (id: string, p: Partial<W>) => setWidgets((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const resize = (id: string, s: string) => setLayouts((ls) => ({ ...ls, [bp]: (ls[bp] ?? []).map((i) => (i.i === id ? { ...i, w: Math.min(SIZES[s][0], bp === "sm" ? 2 : 12), h: SIZES[s][1] } : i)) }));
  async function logout() { await fetch("/api/logout", { method: "POST" }); location.href = "/login"; }

  const shown = widgets.filter((w) => !w.hidden), hidden = widgets.filter((w) => w.hidden);
  const can = editing && !locked;
  useEffect(() => { if (!editing) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", f); return () => removeEventListener("beforeunload", f); }, [editing]);

  return (
    <div className="shell">
      <div className="bar">
        <h1>UWAK Command Center</h1>
        <div className="row">
          {!editing ? <button onClick={start}>Customize dashboard</button> : <>
            <button onClick={() => setLocked(!locked)}>{locked ? "Unlock layout" : "Lock layout"}</button>
            <button onClick={reset}>Reset layout</button><button onClick={cancel}>Cancel changes</button>
            <button className="primary" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save layout"}</button></>}
          <button onClick={logout} aria-label="Sign out"><LogOut size={16} /></button>
        </div>
      </div>
      {msg && <div className="err" role="alert">{msg}</div>}
      {editing && hidden.length > 0 && <div className="tray"><span className="mute">Hidden:</span>{hidden.map((w) => <button key={w.id} onClick={() => patch(w.id, { hidden: false })}><Eye size={14} /> {w.title}</button>)}</div>}
      <Grid layouts={layouts} breakpoints={{ lg: 1100, md: 700, sm: 0 }} cols={{ lg: 12, md: 8, sm: 2 }} rowHeight={60} margin={[14, 14]}
        isDraggable={can} isResizable={can} draggableHandle=".grip" compactType="vertical" preventCollision={false}
        onBreakpointChange={setBp} onLayoutChange={(_, all) => setLayouts(all)}>
        {shown.map((w) => { const Icon = ICON[w.type] ?? Star; return (
          <div key={w.id}><section className={"card" + (can ? " edit" : "")} style={w.accent ? ({ ["--accent" as any]: w.accent }) : undefined}>
            <header>
              {can && <span className="grip" title="Drag"><GripVertical size={16} /></span>}
              <Icon size={16} color="var(--accent)" />
              {can ? <input className="t" value={w.title} maxLength={80} onChange={(e) => patch(w.id, { title: e.target.value })} aria-label="Widget title" /> : <span className="t">{w.title}</span>}
              {can && <><input type="color" value={w.accent ?? "#3ddc84"} onChange={(e) => patch(w.id, { accent: e.target.value })} style={{ width: 32, padding: 2 }} aria-label="Accent color" />
                {Object.keys(SIZES).map((s) => <button key={s} onClick={() => resize(w.id, s)} style={{ padding: "2px 7px" }}>{s}</button>)}
                <button onClick={() => patch(w.id, { hidden: true })} aria-label="Hide widget"><EyeOff size={14} /></button></>}
            </header>
            <div className="body">{w.type === "clock" ? <ClockWidget /> : <Placeholder type={w.type} />}</div>
          </section></div>); })}
      </Grid>
    </div>
  );
}
