"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Could not start the sign-in flow. Please try again.",
  OAuthCallback: "Authentication was interrupted. Please try again.",
  OAuthAccountNotLinked:
    "This email is already linked to another sign-in method.",
  CredentialsSignin: "Invalid email or password.",
  Default: "Something went wrong while signing in. Please try again.",
};

export default function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/my-events";
  const errorCode = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  const errorMessage = errorCode
    ? ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.Default
    : null;

  const handleGoogleSignIn = async () => {
    setLoadingProvider("google");
    await signIn("google", { callbackUrl });
  };

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoadingProvider("email");
    const res = await signIn("email", {
      email: email.trim(),
      callbackUrl,
      redirect: false,
    });

    setLoadingProvider(null);
    if (!res?.error) {
      setEmailSent(true);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100svh-5rem)] flex-col justify-between bg-[#09090B] px-4 pt-8 pb-12 sm:px-6 sm:pt-16 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-65 w-full max-w-160 -translate-x-1/2 rounded-full bg-[#C4F05A]/6 blur-[120px]"
      />

      <div className="relative mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#92918F] transition-colors hover:text-[#F5F5F0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Events</span>
        </Link>

        <div className="mt-10 sm:mt-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
            Attendee Access
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
            Sign in to Cuebase.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#92918F] sm:text-base">
            Access your QR event passes, view your attendance record, and
            download your certificates.
          </p>
        </div>

        {errorMessage && (
          <div className="mt-6 border-l-2 border-red-400 pl-3.5 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="mt-10">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loadingProvider !== null}
            className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black disabled:opacity-60"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.38-1.56 4.04-5.27 4.04-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.8 3.86 14.7 3 12.17 3 7.1 3 3 7.12 3 12.25s4.1 9.25 9.17 9.25c5.29 0 8.81-3.72 8.81-8.96 0-.6-.07-1.06-.15-1.44Z"
              />
            </svg>
            <span>
              {loadingProvider === "google"
                ? "Connecting to Google..."
                : "Continue with Google"}
            </span>
          </button>
        </div>

        <div className="my-8 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/8" />
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#92918F]">
            Or with email
          </span>
          <span className="h-px flex-1 bg-white/8" />
        </div>

        {emailSent ? (
          <div className="border-l-2 border-[#C4F05A] pl-4">
            <p className="text-sm font-medium text-[#F5F5F0]">
              Check your inbox
            </p>
            <p className="mt-1 text-sm text-[#92918F]">
              We sent a sign-in link to{" "}
              <span className="font-mono text-[#F5F5F0]">{email}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmailSent(false);
                setEmail("");
              }}
              className="mt-3 font-mono text-xs text-[#C4F05A] hover:underline"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailSignIn} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-3 text-base text-[#F5F5F0] placeholder-[#92918F]/50 transition-colors focus:border-[#C4F05A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loadingProvider !== null}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#C4F05A] hover:text-[#C4F05A] disabled:opacity-60"
            >
              <span>
                {loadingProvider === "email"
                  ? "Sending link..."
                  : "Continue with Email"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>

      <div className="relative mx-auto mt-14 w-full max-w-md border-t border-white/8 pt-6 text-xs text-[#92918F]">
        <p className="leading-relaxed">
          By continuing, you agree to Cuebase&apos;s Terms of Service and
          Privacy Policy. Looking to organize an event?{" "}
          <Link href="/host" className="text-[#F5F5F0] underline hover:text-[#C4F05A]">
            Visit Host Page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}