import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getActor } from "@/lib/api/auth";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/common/empty-state";
import { ProfileForm } from "@/components/profile/profile-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile Settings" };

export default async function ProfilePage() {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=/profile");

  return (
    <PageContainer className="py-12">
      <PageHeader
        eyebrow="Your account"
        title="Profile settings"
        description="Only collect information the survey actually needs. Identification is optional."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <div>
          <ProfileForm initial={actor.profile} />
          <p className="mt-5 text-sm text-muted">
            Need to leave the project?{" "}
            <Link className="font-medium text-brand-700 hover:underline" href="/support">
              Review data &amp; deletion requests
            </Link>
          </p>
          {!actor.profile.email_verified && (
            <div className="mt-6">
              <EmptyState
                title="Verify your email"
                description="A verified email is required before you can submit ideas or vote."
                action={
                  <Button asChild>
                    <Link href="/sign-in">Back to sign in</Link>
                  </Button>
                }
              />
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24">
          <Card className="border-brand-200 bg-brand-50/60 p-5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            <h2 className="mt-3 font-serif text-lg text-ink">Privacy by default</h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              Public pages show ideas, not account details. Identification data is optional, access
              controlled, and left out of CSV exports.
            </p>
            <Link
              className="mt-4 inline-block text-xs font-medium text-brand-700 hover:underline"
              href="/privacy"
            >
              Read the privacy policy
            </Link>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}
