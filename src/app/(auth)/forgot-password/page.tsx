import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/ResetForms";

export const metadata: Metadata = { title: "Şifremi unuttum" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
