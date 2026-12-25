import type { Metadata } from "next";
import { Suspense } from "react";
import SignInForm from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to Cuebase to access your event tickets, attendance record, and certificates.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100svh-5rem)] bg-background" />
      }
    >
      <SignInForm />
    </Suspense>
  );
}