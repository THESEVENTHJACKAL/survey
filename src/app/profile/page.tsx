import Link from "next/link";
import { redirect } from "next/navigation";
import { getActor } from "@/lib/api/auth";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { ProfileForm } from "@/components/profile/profile-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile Settings" };

export default async function ProfilePage() {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=/profile");

  return (
    <PageContainer className="max-w-3xl py-12">
      <PageHeader
        title="Profile settings"
        description="Only collect information the survey actually needs. Identification is optional."
      />
      <ProfileForm initial={actor.profile} />
      <p className="mt-4 text-sm text-slate-500">
        Need to leave the project?{" "}
        <Link className="text-brand-700 hover:underline" href="/support">Review data &amp; deletion requests</Link>
      </p>
      {!actor.profile.email_verified && (
        <div className="mt-6">
          <EmptyState
            title="Verify your email"
            description="A verified email is required before you can submit ideas or vote."
            action={<Button asChild><Link href="/sign-in">Back to sign in</Link></Button>}
          />
        </div>
      )}
    </PageContainer>
  );
}
