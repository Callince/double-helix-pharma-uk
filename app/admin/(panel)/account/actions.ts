"use server";

import { getSessionUser } from "@/lib/admin/guard";
import { verifyUserPassword, updatePassword } from "@/lib/db/users";

/** Change your own password. Any signed-in user; requires the current password. */
export async function changeMyPasswordAction(formData: FormData): Promise<{ error: string | null }> {
  const me = await getSessionUser();
  if (!me) return { error: "Your session has expired — please sign in again." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 10) return { error: "New password must be at least 10 characters." };
  if (next !== confirm) return { error: "The new passwords don't match." };
  if (next === current) return { error: "New password must be different from the current one." };

  if (!(await verifyUserPassword(me.id, current))) {
    return { error: "Your current password is incorrect." };
  }

  await updatePassword(me.id, next);
  return { error: null };
}
