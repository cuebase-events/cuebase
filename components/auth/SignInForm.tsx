"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { ArrowLeft, ArrowRight, KeyRound } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/my-events";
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
      const msg =
        err instanceof Error ? err.message : "Passkey sign-in failed";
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
      setErrorMessage(
        err instanceof Error ? err.message : "Authentication failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7C3AED] dark:text-[#9878FF]">
        Cuebase Account
      </p>

      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
        {mode === "signin"
          ? "Welcome back"
          : mode === "signup"
            ? "Join Cuebase"
            : mode === "forgot"
              ? "Recover account"
              : "Set new password"}
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {mode === "signin"
          ? "Sign in with a passkey or your email and password."
          : mode === "signup"
            ? "Create an account to discover events and communities."
            : mode === "forgot"
              ? "Enter your email to receive a recovery token."
              : "Enter your recovery token and a new password."}
      </p>

      {errorMessage && (
        <div className="mt-5 rounded-2xl border border-[#FF6B5B]/40 bg-[#FF6B5B]/10 px-4 py-3 text-xs font-medium text-[#FF6B5B]">
          {errorMessage}
        </div>
      )}
      {infoMessage && (
        <div className="mt-5 rounded-2xl border border-[#34D399]/40 bg-[#34D399]/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-[#34D399]">
          {infoMessage}
        </div>
      )}

      {mode === "signin" && passkeySupported && (
        <div className="mt-6">
          <button
            type="button"
            disabled={loading}
            onClick={handlePasskeySignIn}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            <span>Sign in with Passkey</span>
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or continue with email</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "signup" && (
          <div>
            <label className="block text-xs font-semibold text-foreground">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        )}

        {(mode === "signin" || mode === "signup" || mode === "forgot") && (
          <div>
            <label className="block text-xs font-semibold text-foreground">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="username webauthn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        )}

        {mode === "reset" && (
          <div>
            <label className="block text-xs font-semibold text-foreground">
              Recovery Token
            </label>
            <input
              type="text"
              required
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3.5 font-mono text-xs text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        )}

        {(mode === "signin" || mode === "signup" || mode === "reset") && (
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-foreground">
                Password
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-xs font-medium text-[#7C3AED] hover:underline dark:text-[#9878FF]"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <input
              type="password"
              required
              minLength={8}
              autoComplete={
                mode === "signup"
                  ? "new-password"
                  : "current-password webauthn"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <span>
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create Account"
                  : mode === "forgot"
                    ? "Send Recovery Token"
                    : "Update Password"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Home</span>
        </Link>

        {mode === "signin" ? (
          <button
            type="button"
            onClick={() => setMode("signup")}
            className="font-semibold text-[#7C3AED] hover:underline dark:text-[#9878FF]"
          >
            Create an account →
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMode("signin")}
            className="font-semibold text-[#7C3AED] hover:underline dark:text-[#9878FF]"
          >
            Back to sign in →
          </button>
        )}
      </div>
    </div>
  );
}
