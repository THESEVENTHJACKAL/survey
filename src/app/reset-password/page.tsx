import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";

export const metadata = { title: "Reset Password" };

export default function ResetPasswordPage() {
  return <PageContainer className="py-14"><AuthForm mode="reset-password" /></PageContainer>;
}
