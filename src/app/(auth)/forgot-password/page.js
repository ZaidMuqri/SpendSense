"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { AuthSplitLayout } from "@/components/layout/AuthSplitLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await resetPassword({ email: data.email });
      if (result.error) {
        toast.error(result.error);
      } else {
        setSent(true);
      }
    } catch (error) {
      toast.error(error.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="Account recovery"
      title={sent ? "Check your inbox" : "Reset your password"}
      subtitle={
        sent
          ? "We've sent a password reset link to your email address."
          : "Enter your email and we'll send you a secure reset link."
      }
      topActionHref="/login"
      topActionLabel="Back to sign in"
      showcaseTitle="Always in your control."
      showcaseSubtitle="Recover access to your SpendSense account securely with Firebase verification."
    >
      {sent ? (
        <div className="rounded-2xl border border-[var(--line)] bg-white p-6 text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--background)] text-[var(--blue-dark)]">
            <Check className="h-5 w-5" />
          </div>
          <p className="text-sm text-[var(--muted)]">
            Follow the instructions in the email to choose a new password.
          </p>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-full bg-[var(--blue-dark)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--blue-dark)] transition-colors"
          >
            Return to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-[var(--coral)]">{errors.email.message}</p>
            )}
          </div>

          <Button
            type="submit"
            size="large"
            disabled={isSubmitting || loading}
            className="w-full"
          >
            {loading ? "Sending..." : "Send reset link"}
          </Button>

          <p className="pt-2 text-center text-xs text-[var(--muted)]">
            Remember your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[var(--blue-dark)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthSplitLayout>
  );
}
