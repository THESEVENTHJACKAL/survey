import { requireAdmin } from "@/lib/api/auth";
import { apiError } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";

/** Approved survey data only — no user identifiers or sensitive profile fields. */
export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const admin = createAdminClient();
  const { data: ideas, error } = await admin
    .from("ideas")
    .select("id, app_name, short_summary, problem_statement, target_audience, key_features, differentiation, created_at, category_id")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (error) return apiError("QUERY_FAILED", "Export could not be generated.", 500);

  const { data: categories } = await admin.from("categories").select("id, name");
  const names = new Map((categories ?? []).map((category) => [category.id, category.name]));

  const cell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const header = [
    "id", "app_name", "short_summary", "category", "problem_statement",
    "target_audience", "key_features", "differentiation", "created_at",
  ];

  const lines = [header.map(cell).join(",")];
  for (const idea of ideas ?? []) {
    lines.push(
      [
        idea.id,
        idea.app_name,
        idea.short_summary,
        names.get(idea.category_id) ?? "",
        idea.problem_statement,
        idea.target_audience,
        (idea.key_features as string[] | null)?.join("; ") ?? "",
        idea.differentiation,
        idea.created_at,
      ]
        .map(cell)
        .join(","),
    );
  }

  await admin.from("audit_logs").insert({
    admin_user_id: auth.actor.user.id,
    action: "export.approved_ideas",
    target_type: "export",
    target_id: null,
    metadata: { rows: lines.length - 1 },
  });

  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="appvision-approved-ideas.csv"',
      "Cache-Control": "no-store",
    },
  });
}
