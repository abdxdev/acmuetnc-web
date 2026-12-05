import { Resend } from "resend";

export const DEFAULT_FROM_EMAIL = "ACM UET-NC <no-reply@acmuetnc.tech>";
export const DEFAULT_ADMIN_EMAIL = "abdulrahman.abd.dev@gmail.com";
export const DEFAULT_PRESIDENT_EMAIL = "acmuetnewcampus@gmail.com";

export function getSenderEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

export function getAdminInquiryEmail(): string {
  return process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL;
}

export function getChapterPresidentEmail(): string {
  return process.env.CHAPTER_PRESIDENT_EMAIL?.trim() || DEFAULT_PRESIDENT_EMAIL;
}

export function getRegistrationNotificationRecipients(): string[] {
  return dedupeEmails([getChapterPresidentEmail(), getAdminInquiryEmail()]);
}

/** Public info / reply-to address shown to attendees. */
export const CHAPTER_INFO_EMAIL = "contact@acmuetnc.tech";

export const CHAPTER_CONTACT_EMAIL = getAdminInquiryEmail();

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
  /** Set to embed the file inline, referenced from HTML as src="cid:<contentId>". */
  contentId?: string;
}

function dedupeEmails(emails: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of emails) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }

  return result;
}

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
  from,
  subject,
  replyTo,
  text,
  html,
  attachments,
}: {
  to?: string | string[];
  from?: string;
  subject: string;
  replyTo?: string;
  text: string;
  html: string;
  attachments?: EmailAttachment[];
}): Promise<EmailDeliveryResult> {
  const rawRecipients = Array.isArray(to) ? to : [to || getAdminInquiryEmail()];
  const recipientList = dedupeEmails(rawRecipients);
  const recipientLabel = recipientList.join(", ");
  const sender = from?.trim() || getSenderEmail();

  if (recipientList.length === 0) {
    return {
      sent: false,
      configured: Boolean(getResendClient()),
      recipient: "",
      error: "No valid email recipients provided.",
    };
  }

  const resend = getResendClient();
  if (!resend) {
    console.warn(
      `[mailer] RESEND_API_KEY not configured; skipped outbound email from ${sender} to ${recipientLabel} (subject: "${subject}").`
    );
    return {
      sent: false,
      configured: false,
      recipient: recipientLabel,
    };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: sender,
      to: recipientList,
      replyTo: replyTo || undefined,
      subject,
      text,
      html,
      attachments: attachments?.length
        ? attachments.map((a) => ({
            filename: a.filename,
            content: a.content,
            contentType: a.contentType,
            contentId: a.contentId,
          }))
        : undefined,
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
