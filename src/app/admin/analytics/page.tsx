import { AnalyticsPanel } from "@/components/admin/analytics-panel";

export const metadata = { title: "Analytics & Export" };

export default function AnalyticsPage() {
  return (
    <section>
      <h2 className="font-serif text-2xl text-ink">Analytics &amp; export</h2>
      <p className="mt-1 text-sm text-muted">
        Aggregate platform metrics, admin audit history, and a privacy-safe CSV export.
      </p>
      <div className="mt-6">
        <AnalyticsPanel />
      </div>
    </section>
  );
}
