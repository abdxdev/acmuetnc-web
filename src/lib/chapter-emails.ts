import {
  button,
  detailRows,
  emailShell,
  esc,
  firstName,
  formatPkt,
  link,
  paragraph,
  pill,
  quotePanel,
  themeForCategory,
  ticketCard,
  type BuiltEmail,
  type Row,
} from "@/lib/email-layout";

/* ──────────────────────────────────────────────────────────────────────────
 * Internal notification emails sent to the chapter inbox when someone uses
 * the contact form or applies to join. Same visual system as the registration
 * emails (see `email-layout.ts`). `replyTo` is already the visitor's address,
 * so the Reply button simply opens a draft to them.
 * ────────────────────────────────────────────────────────────────────────── */

const theme = themeForCategory("chapter");

function isHttpUrl(value: string): boolean {
  return /^https?:\/\/\S+$/i.test(value);
}

export interface ContactInquiryEmailInput {
  ticketCode: string;
  submittedAt: string;
  topicLabel: string;
  routedDesk: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string;
  message: string;
}

export function buildContactInquiryEmail(input: ContactInquiryEmailInput): BuiltEmail {
  const subject = `[ACM UET-NC ${input.ticketCode}] ${input.topicLabel} — ${input.fullName}`;
  const rows: Row[] = [
    { label: "Name", value: input.fullName, strong: true },
    { label: "Email", value: input.email, html: link(`mailto:${input.email}`, input.email, theme) },
    { label: "Phone", value: input.phone || "N/A" },
    { label: "Organization", value: input.organization },
  ];

  const html = emailShell({
    theme,
    preheader: `${input.fullName} · ${input.topicLabel} · routed to ${input.routedDesk}`,
    context: "Contact form",
    title: "New inquiry.",
    statusPill: pill(input.topicLabel, "accent", theme),
    bodyHtml:
      paragraph(
        `<strong style="color:${theme.ink};">${esc(input.fullName)}</strong> sent a message through the website contact form. It was routed to <strong style="color:${theme.ink};">${esc(input.routedDesk)}</strong>.`,
        theme,
        { size: 16 }
      ) +
      ticketCard(
        {
          title: input.topicLabel,
          lines: [`Routed to ${input.routedDesk}`],
          stubs: [
            { label: "Ticket", value: input.ticketCode, highlight: true },
            { label: "Received", value: formatPkt(input.submittedAt) },
          ],
        },
        theme
      ) +
      detailRows(rows, theme) +
      quotePanel("Message", input.message, theme) +
      `<div style="margin-top:30px;">${button(
        `mailto:${input.email}?subject=${encodeURIComponent(`Re: ${subject}`)}`,
        `Reply to ${firstName(input.fullName)}`,
        "primary",
        theme
      )}</div>` +
      paragraph(
        "Replying to this email also goes straight to them &mdash; the reply-to is already set.",
        theme,
        { size: 12, marginTop: 4 }
      ),
  });

  const text = [
    `Ticket: ${input.ticketCode}`,
    `Routed Desk: ${input.routedDesk}`,
    `Name: ${input.fullName}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone || "N/A"}`,
    `Organization: ${input.organization}`,
    "",
    "Message:",
    input.message,
  ].join("\n");

  return { subject, text, html };
}

export interface JoinApplicationEmailInput {
  memberCode: string;
  submittedAt: string;
  wingLabel: string;
  fullName: string;
  email: string;
  phone: string;
  rollNumber: string;
  department: string;
  semester: string;
  portfolioUrl: string | null;
  motivation: string;
}

export function buildJoinApplicationEmail(input: JoinApplicationEmailInput): BuiltEmail {
  const subject = `[ACM Join Application ${input.memberCode}] ${input.fullName} — ${input.wingLabel}`;
  const portfolio = input.portfolioUrl?.trim() || "";
  const rows: Row[] = [
    { label: "Name", value: input.fullName, strong: true },
    {
      label: "Student ID",
      value: `${input.rollNumber} · ${input.department} (Sem ${input.semester})`,
    },
    { label: "Email", value: input.email, html: link(`mailto:${input.email}`, input.email, theme) },
    { label: "WhatsApp", value: input.phone },
    {
      label: "Portfolio",
      value: portfolio || "N/A",
      html: isHttpUrl(portfolio) ? link(portfolio, portfolio, theme) : undefined,
    },
  ];

  const html = emailShell({
    theme,
    preheader: `${input.fullName} · ${input.wingLabel} · ${input.rollNumber}`,
    context: "Join society",
    title: "New society application.",
    statusPill: pill(input.wingLabel, "accent", theme),
    bodyHtml:
      paragraph(
        `<strong style="color:${theme.ink};">${esc(input.fullName)}</strong> applied to join the ACM Society. Their preferred wing is <strong style="color:${theme.ink};">${esc(input.wingLabel)}</strong>.`,
        theme,
        { size: 16 }
      ) +
      ticketCard(
        {
          title: input.wingLabel,
          lines: ["Preferred wing"],
          stubs: [
            { label: "Application ID", value: input.memberCode, highlight: true },
            { label: "Received", value: formatPkt(input.submittedAt) },
          ],
        },
        theme
      ) +
      detailRows(rows, theme) +
      quotePanel("Statement", input.motivation, theme) +
      `<div style="margin-top:30px;">${button(
        `mailto:${input.email}?subject=${encodeURIComponent(`Re: ${subject}`)}`,
        `Reply to ${firstName(input.fullName)}`,
        "primary",
        theme
      )}</div>` +
      paragraph(
        "Replying to this email also goes straight to them &mdash; the reply-to is already set.",
        theme,
        { size: 12, marginTop: 4 }
      ),
  });

  const text = [
    `Application ID: ${input.memberCode}`,
    `Wing: ${input.wingLabel}`,
    `Name: ${input.fullName}`,
    `Roll No: ${input.rollNumber} | Dept: ${input.department} | Semester: ${input.semester}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    `Portfolio/GitHub: ${input.portfolioUrl || "N/A"}`,
    "",
    "Statement:",
    input.motivation,
  ].join("\n");

  return { subject, text, html };
}
