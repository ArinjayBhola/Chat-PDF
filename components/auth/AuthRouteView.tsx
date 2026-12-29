"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import SignInForm from "@/components/auth/SignInForm";
import SignUpForm from "@/components/auth/SignUpForm";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default function AuthRouteView() {
  const pathname = usePathname() ?? "/sign-in";
  const form = pathname.startsWith("/sign-up")
    ? <SignUpForm />
    : pathname.startsWith("/forgot-password")
      ? <ForgotPasswordForm />
      : <SignInForm />;

  return (
    <Suspense fallback={<div role="status" className="h-52 animate-pulse rounded-xl bg-muted/60" aria-label="Loading account form" />}>
      {form}
    </Suspense>
  );
}
