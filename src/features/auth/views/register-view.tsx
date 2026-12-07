import { AuthLayout } from "@/features/auth/components/auth-layout";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterView() {
  return (
    <AuthLayout currentPath="/register">
      <RegisterForm />
    </AuthLayout>
  );
}