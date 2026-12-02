"use client";
import { useState } from "react";

export function PasswordForm({ next, error }: { next: string; error?: string }) {
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  return <form className="studio-password-form" action="/api/ideas/login" method="post" onSubmit={() => setPending(true)}>
    <input type="hidden" name="next" value={next} />
    <label htmlFor="studio-password" className="studio-label">Shared password</label>
    <div className="studio-password-field">
      <input id="studio-password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" required maxLength={128} aria-invalid={Boolean(error)} aria-describedby={error ? "studio-login-error" : undefined} />
      <button type="button" className="studio-text-button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible(v => !v)}>{visible ? "Hide" : "Show"}</button>
    </div>
    {error ? <p id="studio-login-error" className="studio-form-error" role="alert">{error}</p> : null}
    <button type="submit" className="studio-primary-button" disabled={pending}>{pending ? "Opening…" : "Enter the studio"}<span aria-hidden="true">→</span></button>
  </form>;
}
