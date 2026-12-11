import Link from "next/link";
import { FOOTER_LINKS } from "@/lib/constants";
import { PageContainer } from "@/components/layout/page-container";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-white">
      <PageContainer className="grid gap-8 py-10 sm:grid-cols-[1.4fr_1fr] sm:items-end">
        <div>
          <Link href="/" className="font-serif text-xl text-ink">
            AppVision
          </Link>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            A public notebook for the apps people wish existed.
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:items-end">
          <nav className="flex flex-wrap gap-5 text-sm text-muted" aria-label="Footer">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand-800">
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-xs text-muted">© {new Date().getFullYear()} AppVision</p>
        </div>
      </PageContainer>
    </footer>
  );
}
