import { redirect } from "next/navigation";
import { PageHeader } from "@/components/admin/primitives";
import { getSessionUser } from "@/lib/admin/guard";
import { listUsers } from "@/lib/db/users";
import { UsersClient } from "./UsersClient";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const me = await getSessionUser();
  // Only admins manage team members; editors/viewers get bounced to the dashboard.
  if (!me || me.role !== "admin") redirect("/admin");

  const users = await listUsers();

  return (
    <>
      <PageHeader
        title="Team members"
        subtitle="Create and manage admin console accounts for your colleagues."
      />
      <UsersClient users={users} currentUserId={me.id} />
    </>
  );
}
