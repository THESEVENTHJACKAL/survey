import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";

export const metadata = { title: "Forgot Password" };

export default function ForgotPasswordPage() {
  return <PageContainer className="py-14"><AuthForm mode="forgot-password" /></PageContainer>;
}
