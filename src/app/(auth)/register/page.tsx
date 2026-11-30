import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return <PageContainer className="py-14"><AuthForm mode="register" /></PageContainer>;
}
