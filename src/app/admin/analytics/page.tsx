import { AnalyticsPanel } from "@/components/admin/analytics-panel";
import { PageHeader } from "@/components/common/page-header";

export const metadata = { title: "Analytics & Export" };

export default function AnalyticsPage() {
  return (
    <section>
      <PageHeader
        title="Analytics & export"
        description="Aggregate platform metrics, admin audit history, and a privacy-safe CSV export."
      />
      <AnalyticsPanel />
    </section>
  );
}
