import Link from "next/link";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { IdeaCard } from "@/components/common/idea-card";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/field";
import { CATEGORIES, PLATFORMS } from "@/lib/constants";
import { searchApprovedIdeas } from "@/lib/data/ideas";

export const dynamic = "force-dynamic";

export const metadata = { title: "Explore Ideas" };

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; platform?: string }>;
}) {
  const params = await searchParams;
  const visible = await searchApprovedIdeas({
    q: params.q,
    category: params.category,
    platform: params.platform,
  });
  const filtered = Boolean(params.q || params.category || params.platform);

  return (
    <PageContainer className="py-12">
      <PageHeader
        eyebrow="Discovery"
        title="Explore ideas"
        description="Browse approved app concepts submitted by the community."
      />

      <form className="mb-10 grid gap-5 rounded-lg border border-line bg-white p-5 shadow-card sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto] lg:items-end">
        <div>
          <Label htmlFor="q">Search</Label>
          <Input id="q" name="q" placeholder="App name or keyword…" defaultValue={params.q} />
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <Select id="category" name="category" defaultValue={params.category ?? ""}>
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="platform">Platform</Label>
          <Select id="platform" name="platform" defaultValue={params.platform ?? ""}>
            <option value="">All platforms</option>
            {PLATFORMS.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" className="w-full lg:w-auto">
          Apply filters
        </Button>
      </form>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {visible.length} {visible.length === 1 ? "idea" : "ideas"}
          {filtered ? " match these filters" : " on the board"}
        </p>
        {filtered && (
          <Link href="/explore" className="text-sm font-medium text-brand-700 hover:text-brand-900">
            Clear filters
          </Link>
        )}
      </div>

      {visible.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((idea) => (
            <IdeaCard
              key={idea.id}
              id={idea.id}
              appName={idea.app_name}
              shortSummary={idea.short_summary}
              category={idea.category_name}
              createdAt={idea.created_at}
              voteCount={Number(idea.vote_count)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No ideas found"
          description="Try different filters, or submit the first idea in this category."
          action={
            <Button asChild>
              <Link href="/submit">Submit an Idea</Link>
            </Button>
          }
        />
      )}
    </PageContainer>
  );
}
