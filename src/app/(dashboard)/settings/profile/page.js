"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Mail, Phone, Lock, ArrowLeft } from "lucide-react";
import { updateProfile } from "firebase/auth";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export default function ProfilePage() {
  const { user, resetPassword } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [email] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      if (displayName.trim() && displayName.trim() !== user.displayName) {
        await updateProfile(user, { displayName: displayName.trim() });
      }
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    try {
      await resetPassword({ email: user.email });
      toast.success("Password reset email sent");
    } catch (error) {
      toast.error(error.message || "Failed to send reset email");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--blue-dark)] mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Settings
        </Link>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
          Account
        </p>
        <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
          Profile
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage your personal details and security settings.
        </p>
      </div>

      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Personal information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="displayName">Full Name</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your full name"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                    <Input
                      id="email"
                      value={email}
                      disabled
                      type="email"
                      className="pl-10 bg-[var(--background)] text-[var(--muted)]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-4 border-t border-[var(--line)]">
                <Label htmlFor="phone">Phone Number (optional)</Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-[var(--background)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <Lock className="h-4 w-4 text-[var(--blue-dark)]" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">
                      Password &amp; security
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Send a password reset link to your email.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="small"
                  onClick={handlePasswordReset}
                >
                  Send reset email
                </Button>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
