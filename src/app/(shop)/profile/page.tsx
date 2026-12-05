"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { roleLabel } from "@/lib/format";
import type { AuthUser } from "@/lib/models";
import { useSession } from "@/components/session";
import { Button, Card, Field, Notice, PageHeader, PasswordField, fieldClass } from "@/components/ui";

export default function ProfilePage() {
  const { user, replaceUser } = useSession();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileError, setProfileError] = useState("");
  const [profileOk, setProfileOk] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName ?? "");
    setPhone(user?.phone ?? "");
  }, [user?.fullName, user?.phone]);

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    setProfileError("");
    setProfileOk("");
    setPending(true);
    try {
      const next = await api<AuthUser>("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ fullName, phone }),
      });
      replaceUser(next);
      setProfileOk("Profile updated.");
    } catch (caught) {
      setProfileError(caught instanceof Error ? caught.message : "Could not update your profile");
    } finally {
      setPending(false);
    }
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    setError("");
    setOk("");
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match");
      return;
    }
    setPending(true);
    try {
      await api("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOk("Password updated. Use it the next time you sign in.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update the password");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <PageHeader title="Profile" description="Your name, role, and the password you use to sign in." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <form className="grid gap-3" onSubmit={saveProfile}>
            {profileError ? <Notice>{profileError}</Notice> : null}
            {profileOk ? <Notice tone="ok">{profileOk}</Notice> : null}
            <Field label="Name">
              <input className={fieldClass} value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={2} />
            </Field>
            <Field label="Phone">
              <input className={fieldClass} value={phone} onChange={(event) => setPhone(event.target.value)} />
            </Field>
            <p className="text-sm text-muted">Email stays {user?.email}. A manager changes that. Your role is {user ? roleLabel(user.role) : ""}.</p>
            <Button type="submit" tone="paper" disabled={pending}>Save profile</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-2xl">Update password</h2>
          <form className="grid gap-3" onSubmit={changePassword}>
            {error ? <Notice>{error}</Notice> : null}
            {ok ? <Notice tone="ok">{ok}</Notice> : null}
            <PasswordField
              label="Current password"
              id="current-password"
              autoComplete="current-password"
              minLength={8}
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
            <PasswordField
              label="New password"
              hint="At least 8 characters"
              id="new-password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
            />
            <PasswordField
              label="Confirm new password"
              id="confirm-password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Update password"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
