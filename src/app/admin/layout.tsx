import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { getActor } from "@/lib/api/auth";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const actor = await getActor();
  if (!actor || actor.profile.role !== "admin") redirect("/sign-in?next=/admin");

  return (
    <PageContainer className="py-10">
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl text-ink">Admin workspace</h1>
        <Badge className="bg-amber-50 text-amber-700">Restricted</Badge>
      </div>
      <div className="grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:items-start">
        <AdminNav />
        <div className="min-w-0">{children}</div>
      </div>
    </PageContainer>
  );
}
