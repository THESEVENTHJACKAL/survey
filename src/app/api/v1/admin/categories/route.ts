import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { createAdminClient } from "@/lib/supabase/admin";
import { categorySchema } from "@/lib/validation/api";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const admin = createAdminClient();
  const { data, error } = await admin.from("categories").select("*").order("name");
  if (error) return apiError("QUERY_FAILED", "Categories could not be loaded.", 500);
  return apiOk(data ?? []);
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await parseJson(request, categorySchema);
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const values = {
    name: body.data.name,
    description: body.data.description ?? null,
    is_active: body.data.is_active ?? true,
  };

  const result = body.data.id
    ? await admin.from("categories").update(values).eq("id", body.data.id).select("*").single()
    : await admin.from("categories").insert(values).select("*").single();

  if (result.error) return apiError("SAVE_FAILED", "Category could not be saved.", 500);

  await admin.from("audit_logs").insert({
    admin_user_id: auth.actor.user.id,
    action: body.data.id ? "category.update" : "category.create",
    target_type: "category",
    target_id: result.data.id,
    metadata: { name: values.name },
  });

  return apiOk(result.data);
}
