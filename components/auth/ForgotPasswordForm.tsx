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
    <div className="w-full max-w-[380px]">
      <div className="mb-6 text-left">
        <h2 className="mb-1 text-2xl font-semibold tracking-tight text-foreground">
          Reset Password
        </h2>
        <p className="text-muted-foreground text-sm">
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
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Email address
            </label>
            <Input
              type="email"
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
            className="mt-2 h-11 w-full rounded-xl"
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
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition"
            >
              Back to sign in
            </AuthSwitchLink>
          </div>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">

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
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Reset Code
          </label>
          <Input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            maxLength={6}
            className="h-11 text-center text-2xl tracking-[0.4em] font-mono"
            placeholder="000000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            New Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="h-11 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground transition"
              tabIndex={-1}
            >
              {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Confirm New Password
          </label>
          <div className="relative">
            <Input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="h-11 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground transition"
              tabIndex={-1}
            >
              {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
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
              Resetting...
            </div>
          ) : (
            "Save New Password"
          )}
        </Button>

        <button
          type="button"
          onClick={() => setStep(1)}
          className="w-full text-sm font-medium text-muted-foreground hover:text-foreground mt-4 transition"
        >
          I need a new code
        </button>
      </form>
      )}

    </div>
  );
}
