import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
}) {
  return (
    <div className="mb-10 max-w-3xl">
      {eyebrow && (
        <p className="mb-3 flex items-center gap-3 text-sm font-medium text-brand-700">
          <span className="h-px w-6 bg-brand-400" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h1 className="text-balance font-serif text-4xl leading-[1.05] text-ink sm:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-muted">{description}</p>
      )}
    </div>
  );
}
