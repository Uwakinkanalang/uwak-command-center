import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { dashboardLayouts, widgetConfigs } from "@/db/schema";
import { isOwner } from "@/lib/session";

const BPS = ["lg", "md", "sm"];
export async function GET() {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [l, w] = await Promise.all([db.select().from(dashboardLayouts), db.select().from(widgetConfigs)]);
  return NextResponse.json({ layouts: Object.fromEntries(l.map((r) => [r.breakpoint, r.items])), widgets: w });
}
export async function PUT(req: Request) {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { layouts, widgets } = await req.json();
  if (!layouts || !Array.isArray(widgets)) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  for (const bp of BPS) if (Array.isArray(layouts[bp]))
    await db.insert(dashboardLayouts).values({ breakpoint: bp, items: layouts[bp] })
      .onConflictDoUpdate({ target: dashboardLayouts.breakpoint, set: { items: layouts[bp], updatedAt: sql`now()` } });
  for (const x of widgets)
    await db.insert(widgetConfigs).values({ id: String(x.id), type: String(x.type), title: String(x.title).slice(0, 80), accent: x.accent ?? null, hidden: !!x.hidden })
      .onConflictDoUpdate({ target: widgetConfigs.id, set: { title: String(x.title).slice(0, 80), accent: x.accent ?? null, hidden: !!x.hidden, updatedAt: sql`now()` } });
  return NextResponse.json({ ok: true });
}
export async function DELETE() { // reset layout to defaults
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await db.delete(dashboardLayouts); await db.delete(widgetConfigs);
  return NextResponse.json({ ok: true });
}
