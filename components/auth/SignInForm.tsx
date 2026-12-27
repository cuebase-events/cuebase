"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { ArrowLeft, ArrowRight, Key } from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/tickets";
  const { user, signInWithEmail, signUpWithEmail, applyAuthResponse } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup" | "forgot" | "reset">(
    "signin"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    setPasskeySupported(browserSupportsWebAuthn());
  }, []);

  useEffect(() => {
    if (user) {
      router.replace(callbackUrl);
    }
  }, [user, router, callbackUrl]);

  const handlePasskeySignIn = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setLoading(true);
    try {
      const optsRes = await v1Fetch<{
        options: Parameters<typeof startAuthentication>[0]["optionsJSON"];
        challenge_id: string;
      }>("/passkeys/login/options", {
        method: "POST",
        requireAuth: false,
        body: JSON.stringify({ email: email.trim() || null }),
      });

      const credential = await startAuthentication({
        optionsJSON: optsRes.options,
      });

      const authRes = await v1Fetch<{
        access_token: string;
        refresh_token: string;
        user: {
          id: string;
          username: string;
          full_name: string;
          email: string;
          avatar_url?: string | null;
          is_verified: boolean;
        };
      }>("/passkeys/login/verify", {
        method: "POST",
        requireAuth: false,
        body: JSON.stringify({
          challenge_id: optsRes.challenge_id,
          credential,
        }),
      });

      applyAuthResponse(authRes);
      router.push(callbackUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Passkey sign-in failed";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
        router.push(callbackUrl);
      } else if (mode === "signup") {
        await signUpWithEmail(email.trim(), password, name);
        router.push(callbackUrl);
      } else if (mode === "forgot") {
        const res = await v1Fetch<{
          message: string;
          reset_token?: string | null;
        }>("/auth/forgot-password", {
          method: "POST",
          requireAuth: false,
          body: JSON.stringify({ email: email.trim() }),
        });
        setInfoMessage(res.message);
        if (res.reset_token) {
          setResetToken(res.reset_token);
        }
        setMode("reset");
      } else if (mode === "reset") {
        await v1Fetch("/auth/reset-password", {
          method: "POST",
          requireAuth: false,
          body: JSON.stringify({ token: resetToken.trim(), new_password: password }),
        });
        setInfoMessage("Password updated. You can sign in now.");
        setMode("signin");
        setPassword("");
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BentoCard className="mx-auto w-full max-w-md p-8">
      <StatusPill tone="lavender">Cuebase Account</StatusPill>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B]">
        {mode === "signin"
          ? "Welcome back"
          : mode === "signup"
            ? "Create account"
            : mode === "forgot"
              ? "Recover account"
              : "Set new password"}
      </h1>
      <p className="mt-1.5 text-sm text-[#6B7280]">
        {mode === "signin"
          ? "Sign in with a passkey or your email and password."
          : mode === "signup"
            ? "Create an account to discover events and host meetups."
            : mode === "forgot"
              ? "Enter your email to receive a recovery token."
              : "Enter your recovery token and a new password."}
      </p>

      {errorMessage && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMessage}
        </div>
      )}
      {infoMessage && (
        <div className="mt-5 rounded-2xl border border-[#D4F65B] bg-[#D4F65B]/25 px-4 py-3 text-xs font-medium text-[#18181B]">
          {infoMessage}
        </div>
      )}

      {mode === "signin" && passkeySupported && (
        <button
          type="button"
          onClick={handlePasskeySignIn}
          disabled={loading}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Key size={16} weight="duotone" className="text-[#D4F65B]" />
          <span>Sign in with Passkey</span>
        </button>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <div>
            <label className="block text-xs font-semibold text-[#18181B]">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="mt-1.5 h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            />
          </div>
        )}

        {mode === "reset" && (
          <div>
            <label className="block text-xs font-semibold text-[#18181B]">
              Recovery token
            </label>
            <input
              type="text"
              required
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder="Paste recovery token"
              className="mt-1.5 h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            />
          </div>
        )}

        {mode !== "reset" && (
          <div>
            <label className="block text-xs font-semibold text-[#18181B]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            />
          </div>
        )}

        {mode !== "forgot" && (
          <div>
            <label className="block text-xs font-semibold text-[#18181B]">
              {mode === "reset" ? "New password" : "Password"}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D4F65B] px-6 text-sm font-bold text-[#18181B] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <span>
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send recovery token"
                    : "Update password"}
          </span>
          <ArrowRight size={15} weight="bold" />
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-5 text-xs text-[#6B7280]">
        {mode === "signin" ? (
          <>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className="font-semibold text-[#18181B] hover:underline"
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="hover:text-[#18181B]"
            >
              Forgot password?
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setMode("signin")}
            className="inline-flex items-center gap-1 font-semibold text-[#18181B] hover:underline"
          >
            <ArrowLeft size={13} />
            <span>Back to sign in</span>
          </button>
        )}
      </div>

      <div className="mt-4 text-center">
        <Link href="/" className="text-xs text-[#6B7280] hover:text-[#18181B]">
          Return to home
        </Link>
      </div>
    </BentoCard>
  );
}
