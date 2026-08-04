"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin/guard";
import { createUser, deleteUser, getUserById, listUsers, updatePassword } from "@/lib/db/users";

type Role = "admin" | "editor" | "viewer";
const ROLES: Role[] = ["admin", "editor", "viewer"];

/** Create a team member (admin only). Returns an error string, or null on success. */
export async function createUserAction(formData: FormData): Promise<{ error: string | null }> {
  await assertAdmin();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const full_name = String(formData.get("full_name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "editor") as Role;

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!full_name) return { error: "Full name is required." };
  if (password.length < 10) return { error: "Password must be at least 10 characters." };
  if (!ROLES.includes(role)) return { error: "Invalid role." };

  try {
    await createUser({ email, full_name, password, role });
  } catch (err) {
    if (String(err).includes("email-taken")) return { error: "A user with that email already exists." };
    console.error("[users] create failed", err);
    return { error: "Could not create the user. Please try again." };
  }

  revalidatePath("/admin/users");
  return { error: null };
}

/** Delete a team member (admin only). Blocks removing yourself or the last admin. */
export async function deleteUserAction(id: string): Promise<{ error: string | null }> {
  const me = await assertAdmin();

  if (id === me.id) return { error: "You can't delete your own account." };

  const target = await getUserById(id);
  if (!target) return { error: null }; // already gone

  if (target.role === "admin") {
    const admins = (await listUsers()).filter((u) => u.role === "admin").length;
    if (admins <= 1) return { error: "Can't delete the last administrator." };
  }

  await deleteUser(id);
  revalidatePath("/admin/users");
  return { error: null };
}

/** Set a new temporary password for a team member (admin only). */
export async function resetPasswordAction(id: string, newPassword: string): Promise<{ error: string | null }> {
  await assertAdmin();
  if (newPassword.length < 10) return { error: "Password must be at least 10 characters." };
  const ok = await updatePassword(id, newPassword);
  if (!ok) return { error: "That user no longer exists." };
  return { error: null };
}
