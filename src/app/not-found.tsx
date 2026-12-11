import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";

export default function NotFound() {
  return (
    <PageContainer className="max-w-xl py-24 text-center">
      <p className="font-serif text-5xl text-brand-400">404</p>
      <h1 className="mt-3 text-balance font-serif text-3xl text-ink">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 leading-7 text-muted">
        It may have moved, or it may not be publicly available.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/explore">Explore ideas</Link>
        </Button>
      </div>
    </PageContainer>
  );
}
