"use server";

import { revalidatePath } from "next/cache";
import { getEnquiryById, updateEnquiryStatus } from "@/lib/db/enquiries";
import { assertEditor } from "@/lib/admin/guard";
import { sendEmail } from "@/lib/email";
import { renderBrandedEmail } from "@/lib/email-template";
import { site } from "@/lib/site";

export async function setEnquiryStatusAction(id: string, status: string) {
  await assertEditor();
  await updateEnquiryStatus(id, status);
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
}

/** Email a reply to the lead via Resend, then mark the enquiry "contacted". */
export async function replyToEnquiryAction(
  id: string,
  subject: string,
  message: string,
): Promise<{ error: string | null }> {
  await assertEditor();

  const subj = subject.trim();
  const body = message.trim();
  if (!subj) return { error: "Subject is required." };
  if (!body) return { error: "Message is required." };

  const enquiry = await getEnquiryById(id);
  if (!enquiry) return { error: "Enquiry not found." };

  const res = await sendEmail({
    to: enquiry.email,
    subject: subj,
    text: body, // plain-text fallback
    html: renderBrandedEmail(body), // branded HTML with logo
    // Lead replies go to the company inbox, not the no-reply sender.
    replyTo: process.env.CONTACT_TO || site.contact.email,
  });
  if (!res.ok) return { error: res.error || "Could not send the email." };

  await updateEnquiryStatus(id, "contacted");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { error: null };
}
