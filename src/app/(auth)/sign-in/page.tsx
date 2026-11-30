import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";

export const metadata = { title: "Sign In" };

export default function SignInPage() {
  return <PageContainer className="py-14"><AuthForm mode="sign-in" /></PageContainer>;
}
