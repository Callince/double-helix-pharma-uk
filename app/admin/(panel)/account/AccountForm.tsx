"use client";

import { useRef, useState, useTransition } from "react";
import { AdminButton } from "@/components/admin/primitives";
import { Input } from "@/components/admin/Form";
import { changeMyPasswordAction } from "./actions";

export function AccountForm() {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(formData: FormData) {
    setError(null);
    setDone(false);
    start(async () => {
      const res = await changeMyPasswordAction(formData);
      if (res.error) setError(res.error);
      else {
        setDone(true);
        formRef.current?.reset();
      }
    });
  }

  return (
    <form ref={formRef} action={onSubmit} className="space-y-4">
      <Input label="Current password" name="current" type="password" required />
      <Input label="New password" name="next" type="password" required hint="At least 10 characters." />
      <Input label="Confirm new password" name="confirm" type="password" required />

      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>}
      {done && (
        <p className="rounded-lg bg-green/12 px-3 py-2 text-sm font-medium text-green-ink">
          Password updated. Use it next time you sign in.
        </p>
      )}

      <div className="flex items-center gap-3 border-t border-line pt-5">
        <AdminButton type="submit" variant="green" icon="check">
          {pending ? "Saving…" : "Change password"}
        </AdminButton>
      </div>
    </form>
  );
}
