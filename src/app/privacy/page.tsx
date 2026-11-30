import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="29 November 2026"
      intro="We collect only the information needed to run the survey and publish aggregate results."
      sections={[
        { heading: "What we collect", body: "Your email address, basic profile details, the ideas you submit, and the votes you cast. Identification details are optional and never shown publicly." },
        { heading: "How we use it", body: "To verify accounts, moderate submissions, prevent duplicate votes, and calculate results. We do not sell personal data." },
        { heading: "Who can access it", body: "Administrators can access profile and submission data for moderation. Public pages and exports exclude sensitive fields by default." },
        { heading: "Your choices", body: "You can request correction or deletion of your data, subject to legal obligations." },
        { heading: "Contact", body: "Use the support page to reach the platform team about privacy requests." },
      ]}
    />
  );
}
