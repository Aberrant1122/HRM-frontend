"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { loginUserAction } from "@/lib/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResumeEmployeeForm({ onResume }: { onResume: () => void }) {
  const { user, resumeSession, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (!user) return null;
  const email = user.email;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password") || "");
    form.reset();
    setBusy(true);
    setMessage("");
    try {
      const result = await loginUserAction({ email, password });
      if ("error" in result) {
        setMessage(result.message || "Sign-in failed. Please try again.");
      } else if (resumeSession(result)) {
        onResume();
      } else {
        setMessage("Only the same administrator can resume this form.");
      }
    } catch {
      setMessage("Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto my-8 w-full max-w-md space-y-4 rounded-xl border bg-white p-5">
      <h2 className="text-xl font-semibold">Sign in to continue adding this employee</h2>
      <p role="alert">HRM could not verify your session. Your entries will stay in this tab while you sign in. Review the form before submitting.</p>
      <Label htmlFor="resume-email">HRM account</Label>
      <Input id="resume-email" type="email" autoComplete="username" value={user.email} readOnly />
      <Label htmlFor="resume-password">Password</Label>
      <Input id="resume-password" name="password" autoComplete="current-password" type="password" required disabled={busy} />
      {message && <p role="alert" className="text-red-700">{message}</p>}
      <Button className="w-full" type="submit" disabled={busy}>Sign in and continue</Button>
      <Button className="w-full" type="button" variant="outline" disabled={busy} onClick={logout}>Discard form and sign out</Button>
    </form>
  );
}
