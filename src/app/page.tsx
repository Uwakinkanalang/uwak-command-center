import { db } from "@/db";
import { dashboardLayouts, widgetConfigs } from "@/db/schema";
import Dashboard from "@/components/Dashboard";
export const dynamic = "force-dynamic";

export default async function Home() {
  let saved: { layouts: Record<string, any>; widgets: any[] } | null = null; let dbError = "";
  try {
    const [l, w] = await Promise.all([db.select().from(dashboardLayouts), db.select().from(widgetConfigs)]);
    saved = { layouts: Object.fromEntries(l.map((r) => [r.breakpoint, r.items])), widgets: w };
  } catch (e) { dbError = "Database unreachable or not migrated. Layout changes cannot be saved until it is."; }
  return <Dashboard saved={saved} dbError={dbError} />;
}
