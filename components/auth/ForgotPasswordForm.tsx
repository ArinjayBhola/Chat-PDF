// UI REDESIGN
"use client";

import { useState } from "react";
import AuthSwitchLink from "@/components/auth/AuthSwitchLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const res = await axios.post("/api/auth/forgot-password", { email });
      setSuccess(res.data.message);
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      await axios.post("/api/auth/reset-password", { email, otp, newPassword });
      window.history.pushState(null, "", "/sign-in?reset=success");
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form w-full max-w-[400px]">
      <div className="auth-heading mb-5 text-left sm:mb-6">
        <h2 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.035em] text-foreground">
          Reset Password
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step === 1 ? "Enter your email to receive a secure code." : "Enter your reset code and new password."}
        </p>
      </div>

      {/* FORM */}
      {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">

          {error && (
            <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-[13px] font-semibold text-foreground">
              Email address
            </label>
            <Input
              type="email"
              id="forgot-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11"
              placeholder="name@example.com"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="auth-primary-button mt-1 h-11 w-full rounded-xl font-semibold transition-all"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin text-primary-foreground" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Sending code...
              </div>
            ) : (
              "Send Reset Code"
            )}
          </Button>

          <div className="mt-4 text-center">
            <AuthSwitchLink
              href="/sign-in"
              className="rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Back to sign in
            </AuthSwitchLink>
          </div>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-3.5">

        {success && (
          <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-4 animate-in fade-in duration-300">
            <p className="text-sm text-primary font-medium">
              {success}
            </p>
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="reset-otp" className="mb-1.5 block text-[13px] font-semibold text-foreground">
            Reset Code
          </label>
          <Input
            id="reset-otp"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            maxLength={6}
            className="h-11 text-center font-mono text-2xl tracking-[0.4em]"
            placeholder="000000"
          />
        </div>

        <div>
          <label htmlFor="reset-new-password" className="mb-1.5 block text-[13px] font-semibold text-foreground">
            New Password
          </label>
          <div className="relative">
            <Input
              id="reset-new-password"
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="h-11 pr-11"
              placeholder="••••••••"
            />
              <button
              type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
                className="auth-password-toggle absolute inset-y-0 right-1.5 my-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="reset-confirm-password" className="mb-1.5 block text-[13px] font-semibold text-foreground">
            Confirm New Password
          </label>
          <div className="relative">
            <Input
              id="reset-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="h-11 pr-11"
              placeholder="••••••••"
            />
              <button
              type="button"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((v) => !v)}
                className="auth-password-toggle absolute inset-y-0 right-1.5 my-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="auth-primary-button mt-1 h-11 w-full rounded-xl font-semibold transition-all"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 animate-spin text-primary-foreground" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Resetting...
            </div>
          ) : (
            "Save New Password"
          )}
        </Button>

        <button
          type="button"
          onClick={() => setStep(1)}
          className="mt-4 w-full text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          I need a new code
        </button>
      </form>
      )}

    </div>
  );
}
