// UI REDESIGN
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthSwitchLink from "@/components/auth/AuthSwitchLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaGoogle, FaEye, FaEyeSlash } from "react-icons/fa";

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams?.get("callbackUrl") || "/";
  const resetSuccess = searchParams?.get("reset") === "success";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setError("Failed to sign in with Google");
      setIsLoading(false);
    }
  };

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
        setIsLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[380px]">
      <div className="mb-7 text-left">
        <h2 className="mb-1 text-2xl font-semibold tracking-tight text-foreground">
          Welcome back
        </h2>
        <p className="text-muted-foreground text-sm">
          Please enter your details to sign in.
        </p>
      </div>

      {resetSuccess && (
        <div className="mb-6 rounded-lg border border-primary/20 bg-primary/10 p-3 text-sm text-primary shadow-sm">
          Password successfully reset. You can now log in.
        </div>
      )}

      {/* GOOGLE BUTTON */}
      <Button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        variant="outline"
        className="mb-6 h-11 w-full rounded-xl font-semibold"
      >
        <FaGoogle className="mr-2 w-4 h-4 text-muted-foreground" />
        Sign in with Google
      </Button>

      {/* DIVIDER */}
      <div className="mb-6 flex items-center">
        <div className="flex-grow border-t border-border"></div>
        <span className="px-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Or continue with email</span>
        <div className="flex-grow border-t border-border"></div>
      </div>

      {/* FORM */}
      <form onSubmit={handleCredentialsSignIn} className="space-y-4">

        {error && (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div>
            <label htmlFor="signin-email" className="mb-1.5 block text-sm font-medium text-foreground">
            Email address
          </label>
          <Input
            type="email"
            id="signin-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-11 pr-10"
            placeholder="name@example.com"
            suppressHydrationWarning
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="signin-password" className="block text-sm font-medium text-foreground">
              Password
            </label>
            <AuthSwitchLink href="/forgot-password" className="text-sm font-medium text-primary hover:text-primary/80 transition">
              Forgot password?
            </AuthSwitchLink>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              id="signin-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-11 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground transition"
            >
              {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="mt-2 h-11 w-full rounded-xl"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 animate-spin text-primary-foreground" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Signing in...
            </div>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <AuthSwitchLink
          href="/sign-up"
          className="rounded-sm font-semibold text-primary transition hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Sign up
        </AuthSwitchLink>
      </p>

    </div>
  );
}
