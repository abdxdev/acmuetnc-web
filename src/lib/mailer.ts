import { Resend } from "resend";

export const CHAPTER_CONTACT_EMAIL =
  process.env.CONTACT_TO_EMAIL?.trim() || "contact@acmuetnc.com";

export interface EmailDeliveryResult {
  sent: boolean;
  configured: boolean;
  recipient: string;
  id?: string;
  error?: string;
}

let cachedResend: Resend | null = null;
let cachedApiKey: string | null = null;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;

  if (!cachedResend || cachedApiKey !== apiKey) {
    cachedResend = new Resend(apiKey);
    cachedApiKey = apiKey;
  }

  return cachedResend;
}

export async function sendChapterEmail({
  to,
  subject,
  replyTo,
  text,
  html,
}: {
  to?: string | string[];
  subject: string;
  replyTo?: string;
  text: string;
  html: string;
}): Promise<EmailDeliveryResult> {
  const recipientList = Array.isArray(to) ? to : [to || CHAPTER_CONTACT_EMAIL];
  const recipientLabel = recipientList.join(", ");
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `ACM UET-NC Website <${CHAPTER_CONTACT_EMAIL}>`;

  const resend = getResendClient();
  if (!resend) {
    console.warn(
      `[mailer] RESEND_API_KEY not configured; skipped outbound email to ${recipientLabel} (subject: "${subject}").`
    );
    return {
      sent: false,
      configured: false,
      recipient: recipientLabel,
    };
  }

  try {
    const { data, error } = await resend.emails.send({
      from,
      to: recipientList,
      replyTo: replyTo || undefined,
      subject,
      text,
      html,
    });

    if (error) {
      console.error(
        `[mailer] Resend failed sending email to ${recipientLabel}:`,
        error.message
      );
      return {
        sent: false,
        configured: true,
        recipient: recipientLabel,
        error: error.message,
      };
    }

    return {
      sent: true,
      configured: true,
      recipient: recipientLabel,
      id: data?.id,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown Resend delivery error";
    console.error(
      `[mailer] Failed sending email to ${recipientLabel}:`,
      message
    );
    return {
      sent: false,
      configured: true,
      recipient: recipientLabel,
      error: message,
    };
  }
}
