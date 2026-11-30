import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="29 November 2026"
      intro="Plain-language rules for participating in AppVision."
      sections={[
        { heading: "Who can participate", body: "You need a verified account to submit an idea or vote. You remain responsible for the content you submit." },
        { heading: "Submission guidelines", body: "Describe a specific app idea clearly. Spam, abusive content, and duplicates may be rejected or archived by moderators." },
        { heading: "Voting", body: "One vote per participant per poll. Vote changes are allowed only when the poll enables them and remains open." },
        { heading: "Results", body: "Results are calculated from valid votes. Moderators cannot manually alter totals." },
        { heading: "Availability", body: "The platform may be updated or temporarily unavailable for maintenance." },
      ]}
    />
  );
}
