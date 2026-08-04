import { redirect } from "next/navigation";
import { PageHeader, Card } from "@/components/admin/primitives";
import { getSessionUser } from "@/lib/admin/guard";
import { AccountForm } from "./AccountForm";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const me = await getSessionUser();
  if (!me) redirect("/admin/login");

  return (
    <>
      <PageHeader title="My account" subtitle="Update your own sign-in password." />
      <Card>
        <div className="grid gap-6 md:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-display text-base font-semibold text-navy">Change password</h2>
            <p className="mt-1 text-sm text-muted">
              Signed in as <span className="font-medium text-navy">{me.email}</span>. You&apos;ll keep your
              current session; the new password applies at your next sign-in.
            </p>
          </div>
          <AccountForm />
        </div>
      </Card>
    </>
  );
}
