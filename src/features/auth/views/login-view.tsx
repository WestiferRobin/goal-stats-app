import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginView() {
  return (
    <AuthLayout currentPath="/login">
      <LoginForm />
    </AuthLayout>
  );
}