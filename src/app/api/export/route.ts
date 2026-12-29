// GET /api/export: downloads all of the signed-in user's data as JSON.
import { requireUser } from "@/lib/auth";
import { unwrap } from "@/lib/db-errors";

export async function GET() {
  const { db } = await requireUser();
  const [settings, items] = await Promise.all([
    db.from("settings").select("*").maybeSingle(),
    db.from("items").select("*").order("planned_date", { ascending: true }),
  ]);

  const body = {
    app: "life-planner",
    format_version: 1,
    exported_at: new Date().toISOString(),
    settings: unwrap(settings),
    items: unwrap(items),
  };

  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="life-planner-export-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
