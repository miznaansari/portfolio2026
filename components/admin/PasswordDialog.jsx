"use client";

import { useState } from "react";
import { Dialog } from "radix-ui";
import { useConsole } from "./Console";
import { send } from "./send";

const FIELDS = [
  { name: "current", label: "Current password", autoComplete: "current-password" },
  { name: "next", label: "New password, at least 10 characters", autoComplete: "new-password" },
];

export default function PasswordDialog({ onClose }) {
  const { say } = useConsole();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await send("auth/password", { body: Object.fromEntries(new FormData(event.currentTarget)) });
      say("Password changed. Every other device is signed out.");
      onClose();
    } catch (error) {
      setErrors(error.fields ?? { next: error.message });
      setBusy(false);
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content
          aria-describedby={undefined}
          className="panel fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100vw-40px))] -translate-x-1/2 -translate-y-1/2 p-7"
        >
          <Dialog.Title className="text-[24px] font-bold leading-tight">Change password</Dialog.Title>
          <form onSubmit={submit} className="mt-7 space-y-7">
            {FIELDS.map(({ name, label, autoComplete }) => (
              <div key={name}>
                <label htmlFor={`p-${name}`} className="text-[14px] font-semibold text-muted">
                  {label}
                </label>
                <input
                  id={`p-${name}`}
                  name={name}
                  type="password"
                  required
                  autoComplete={autoComplete}
                  aria-invalid={errors[name] ? "true" : undefined}
                  aria-describedby={errors[name] ? `p-${name}-note` : undefined}
                  className="field"
                />
                {errors[name] && (
                  <p id={`p-${name}-note`} className="mt-2 text-[14px] text-alert">
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}
            <div className="flex items-center justify-end gap-7">
              <Dialog.Close className="btn-text">Cancel</Dialog.Close>
              <button type="submit" disabled={busy} className="btn-violet">
                {busy ? "Changing" : "Change password"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
