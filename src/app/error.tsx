"use client";

import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageContainer className="py-24 text-center">
      <h1 className="text-3xl font-semibold text-slate-900">Something went wrong</h1>
      <p className="mt-3 text-slate-600">Please try again. If the problem continues, contact support.</p>
      <Button onClick={reset} className="mt-6">Try again</Button>
    </PageContainer>
  );
}
