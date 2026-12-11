"use client";

import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageContainer className="max-w-xl py-24 text-center">
      <p className="text-sm font-medium text-brand-600">Something went wrong</p>
      <h1 className="mt-3 text-balance font-serif text-3xl text-ink">We hit an unexpected error</h1>
      <p className="mt-3 leading-7 text-muted">
        Please try again. If the problem continues, contact support and mention what you were doing.
      </p>
      <Button onClick={reset} className="mt-6">
        Try again
      </Button>
    </PageContainer>
  );
}
