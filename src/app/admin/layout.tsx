import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { getActor } from "@/lib/api/auth";

const adminLinks = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/submissions", label: "Moderation queue" },
  { href: "/admin/polls", label: "Polls" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/analytics", label: "Analytics & export" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const actor = await getActor();
  if (!actor || actor.profile.role !== "admin") redirect("/sign-in?next=/admin");

  return (
    <PageContainer className="py-12">
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Admin</h1>
        <Badge className="bg-amber-50 text-amber-700">Restricted</Badge>
      </div>
      <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Admin">
          {adminLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-white hover:text-brand-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </PageContainer>
  );
}
