import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <LegalPage
      title="Support"
      updated="29 November 2026"
      intro="Need help with your account, a submission, or a report?"
      sections={[
        { heading: "Account help", body: "Use the password reset link on the sign-in page if you cannot access your account." },
        { heading: "Submission status", body: "Your dashboard shows whether an idea is pending, approved, rejected, or archived, along with moderator feedback." },
        { heading: "Reporting content", body: "Signed-in participants can report an idea from its detail page. Reports are never publicly attributed." },
        { heading: "Data requests", body: "For correction or deletion requests, contact the platform team with the email address used to register." },
      ]}
    />
  );
}
