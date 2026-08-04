"use client";

import { useRef, useState, useTransition } from "react";
import { Card, AdminButton, StatusBadge } from "@/components/admin/primitives";
import { Input, Select } from "@/components/admin/Form";
import { parseDbDate } from "@/lib/admin/data";
import { createUserAction, deleteUserAction, resetPasswordAction } from "./actions";

type User = {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "editor" | "viewer";
  created_at: string;
};

const ROLE_HINT =
  "Admin: full access incl. team & settings. Editor: content only (blog, services, FAQs, media). Viewer: read-only.";

export function UsersClient({ users, currentUserId }: { users: User[]; currentUserId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function onCreate(formData: FormData) {
    setError(null);
    setNotice(null);
    start(async () => {
      const res = await createUserAction(formData);
      if (res.error) setError(res.error);
      else {
        setNotice("Team member created.");
        formRef.current?.reset();
      }
    });
  }

  function onDelete(id: string, name: string) {
    if (!confirm(`Delete ${name}? They will lose access immediately.`)) return;
    setError(null);
    start(async () => {
      const res = await deleteUserAction(id);
      if (res.error) setError(res.error);
    });
  }

  function onReset(id: string, name: string) {
    const pw = prompt(`New temporary password for ${name} (min 10 characters):`);
    if (pw === null) return; // cancelled
    setError(null);
    setNotice(null);
    start(async () => {
      const res = await resetPasswordAction(id, pw);
      if (res.error) setError(res.error);
      else setNotice(`Password updated for ${name}.`);
    });
  }

  return (
    <div className="space-y-6">
      {/* Create form */}
      <Card>
        <div className="grid gap-6 md:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-display text-base font-semibold text-navy">Add a team member</h2>
            <p className="mt-1 text-sm text-muted">
              They sign in at <span className="font-medium text-navy">/admin/login</span> with the email and
              password you set here. Ask them to change the password after first sign-in.
            </p>
          </div>

          <form ref={formRef} action={onCreate} className="space-y-4">
            <Input label="Full name" name="full_name" required placeholder="Jane Smith" />
            <Input label="Email" name="email" type="email" required placeholder="jane@doublehelixpharma.co.uk" />
            <Input
              label="Temporary password"
              name="password"
              type="password"
              required
              hint="At least 10 characters."
            />
            <Select
              label="Role"
              name="role"
              defaultValue="editor"
              options={[
                { value: "admin", label: "Admin" },
                { value: "editor", label: "Editor" },
                { value: "viewer", label: "Viewer" },
              ]}
            />
            <p className="text-xs text-muted">{ROLE_HINT}</p>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>
            )}
            {notice && (
              <p className="rounded-lg bg-green/12 px-3 py-2 text-sm font-medium text-green-ink">
                {notice}
              </p>
            )}

            <div className="flex items-center gap-3 border-t border-line pt-5">
              <AdminButton type="submit" variant="green" icon="check">
                {pending ? "Saving…" : "Create user"}
              </AdminButton>
            </div>
          </form>
        </div>
      </Card>

      {/* Existing users */}
      <Card pad={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-surface/70 text-left">
                {["Name", "Email", "Role", "Added", ""].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-[0.7rem] font-semibold uppercase tracking-wide text-muted"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line/70 last:border-0 hover:bg-surface/60">
                  <td className="px-5 py-3.5 font-medium text-navy">
                    {u.full_name}
                    {u.id === currentUserId && <span className="ml-2 text-xs text-muted">(you)</span>}
                  </td>
                  <td className="px-5 py-3.5 text-ink">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={u.role} />
                  </td>
                  <td className="px-5 py-3.5 text-muted">
                    {parseDbDate(u.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-4">
                      <button
                        onClick={() => onReset(u.id, u.full_name)}
                        disabled={pending}
                        className="text-sm font-medium text-navy hover:underline disabled:opacity-50"
                      >
                        Reset password
                      </button>
                      {u.id !== currentUserId && (
                        <button
                          onClick={() => onDelete(u.id, u.full_name)}
                          disabled={pending}
                          className="text-sm font-medium text-rose-600 hover:underline disabled:opacity-50"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
