"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from "lucide-react";
import { AcmLogo } from "@/components/acm-logo";
import { OchiButton, OchiFilterPill } from "./rounded-button";
import {
  CHAPTER_CONTACT_EMAIL,
  CONTACT_TOPICS,
  CONTACT_TOPICS_BY_ID,
  type ContactTopicId,
} from "@/data/contact";
import { positionsById } from "@/data/hierarchy";

interface InquiryReceipt {
  ticketCode: string;
  submittedAt: string;
  topic: ContactTopicId;
  routedDesk: string;
  fullName: string;
  email: string;
  organization: string;
}

export function OchiContactForm() {
  const [topic, setTopic] = useState<ContactTopicId>("general");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [copiedTicket, setCopiedTicket] = useState(false);

  const activeTopic = CONTACT_TOPICS_BY_ID[topic];
  const routedOfficer = positionsById[activeTopic.officerId];

  const copyTicket = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2000);
    } catch {}
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          organization: organization.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "Could not submit inquiry. Please review every field."
        );
        return;
      }

      setReceipt(data.receipt);
      setEmailSent(Boolean(data.emailDelivery?.sent));
    } catch {
      setErrorMsg(
        "Network error while sending your inquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReceipt(null);
    setEmailSent(false);
    setFullName("");
    setOrganization("");
    setEmail("");
    setPhone("");
    setMessage("");
    setErrorMsg(null);
  };

  if (receipt) {
    return (
      <section className="w-full ochi-px py-14">
        <div className="rounded-[16px] border border-[rgba(241,241,241,0.22)] bg-[#181818] p-6 sm:p-10 flex flex-col lg:flex-row items-start justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/40 bg-[#10b981]/15 px-3.5 py-1 text-xs font-semibold text-[#34d399]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {emailSent
                  ? `Emailed to ${CHAPTER_CONTACT_EMAIL}`
                  : `Logged for ${CHAPTER_CONTACT_EMAIL}`}
              </span>
            </div>
            <h2 className="mt-4 font-founders uppercase text-4xl sm:text-5xl text-[#F1F1F1] leading-none">
              Inquiry Logged ·{" "}
              <span className="font-mono text-[#FF6B1A] tabular-data">
                {receipt.ticketCode}
              </span>
            </h2>
            <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
              Your inquiry has been routed to{" "}
              <strong className="text-[#F1F1F1]">{receipt.routedDesk}</strong>{" "}
              (<span className="text-[#F1F1F1]">{CHAPTER_CONTACT_EMAIL}</span>).
              Keep your ticket code handy if following up on{" "}
              <a
                href="https://www.instagram.com/acmuetnewcampus/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#FF6B1A] text-[#F1F1F1] hover:text-[#FF6B1A]"
              >
                @acmuetnewcampus
              </a>
              .
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <OchiButton
                onClick={() => copyTicket(receipt.ticketCode)}
                title={copiedTicket ? "Ticket Copied" : "Copy Ticket Code"}
                variant="orange"
                icon={
                  copiedTicket ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    <Copy size={15} aria-hidden="true" />
                  )
                }
              />
              <OchiButton
                onClick={resetForm}
                title="Send Another Inquiry"
                variant="outline"
                icon={<RotateCcw size={15} aria-hidden="true" />}
              />
            </div>
          </div>

          <div className="w-full max-w-sm rounded-[14px] border border-white/15 bg-[#111111] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <AcmLogo variant="color-light-text" className="h-9 w-auto" />
              <span className="font-mono text-xs font-bold text-[#FF6B1A] tabular-data">
                {receipt.ticketCode}
              </span>
            </div>
            <dl className="space-y-2.5 text-xs">
              <div>
                <dt className="text-[#787878]">Assigned Desk</dt>
                <dd className="font-semibold text-[#F1F1F1] mt-0.5">
                  {receipt.routedDesk}
                </dd>
              </div>
              <div>
                <dt className="text-[#787878]">Chapter Email</dt>
                <dd className="font-semibold text-[#FF6B1A] mt-0.5">
                  {CHAPTER_CONTACT_EMAIL}
                </dd>
              </div>
              <div>
                <dt className="text-[#787878]">Sender</dt>
                <dd className="font-semibold text-[#F1F1F1] mt-0.5">
                  {receipt.fullName} · {receipt.organization}
                </dd>
              </div>
              <div>
                <dt className="text-[#787878]">Reply Email</dt>
                <dd className="font-semibold text-[#F1F1F1] mt-0.5 break-all">
                  {receipt.email}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full ochi-px py-8 md:py-14">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-10 items-start">
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-widest text-[#A3A3A3] mb-3">
              Select Chapter Wing Desk
            </legend>
            <div className="flex flex-wrap gap-2">
              {CONTACT_TOPICS.map((item) => (
                <OchiFilterPill
                  key={item.id}
                  label={item.label}
                  active={item.id === topic}
                  onClick={() => setTopic(item.id)}
                />
              ))}
            </div>
          </fieldset>

          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3 md:w-1/2">
                <label
                  htmlFor="contact-fullName"
                  className="ochi-subheading text-[#F1F1F1] shrink-0"
                >
                  Hi! My name is
                </label>
                <input
                  id="contact-fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name*"
                  className="ochi-paragraph w-full font-neue text-[#F1F1F1] placeholder:text-[#787878] bg-transparent border-b border-[rgba(241,241,241,0.3)] focus:border-[#FF6B1A] text-left sm:text-center py-2 outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-3 md:w-1/2">
                <label
                  htmlFor="contact-organization"
                  className="ochi-subheading text-[#F1F1F1] shrink-0"
                >
                  from
                </label>
                <input
                  id="contact-organization"
                  type="text"
                  required
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="University / org*"
                  className="ochi-paragraph w-full font-neue text-[#F1F1F1] placeholder:text-[#787878] bg-transparent border-b border-[rgba(241,241,241,0.3)] focus:border-[#FF6B1A] text-left sm:text-center py-2 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <label
                htmlFor="contact-email"
                className="ochi-subheading text-[#F1F1F1] shrink-0"
              >
                You can reach me at
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu.pk*"
                className="ochi-paragraph w-full font-neue text-[#F1F1F1] placeholder:text-[#787878] bg-transparent border-b border-[rgba(241,241,241,0.3)] focus:border-[#FF6B1A] text-left sm:text-center py-2 outline-none transition-colors"
              />
              <span className="ochi-subheading text-[#F1F1F1] shrink-0 hidden lg:inline">
                to start.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <label
                htmlFor="contact-phone"
                className="ochi-subheading text-[#F1F1F1] shrink-0"
              >
                Optional WhatsApp number
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX (optional)"
                className="ochi-paragraph w-full font-mono text-[#F1F1F1] placeholder:text-[#787878] bg-transparent border-b border-[rgba(241,241,241,0.3)] focus:border-[#FF6B1A] text-left sm:text-center py-2 outline-none transition-colors"
              />
            </div>

            <div className="flex flex-col gap-3">
              <label
                htmlFor="contact-message"
                className="ochi-subheading text-[#F1F1F1]"
              >
                And here is what I need help with:
              </label>
              <textarea
                id="contact-message"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about your registration query, sponsorship proposal, workshop collaboration, or brand request*"
                className="ochi-paragraph w-full font-neue text-[#F1F1F1] placeholder:text-[#787878] bg-[#181818] rounded-[12px] border border-[rgba(241,241,241,0.22)] focus:border-[#FF6B1A] px-4 py-3 outline-none transition-colors"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-xs sm:text-sm font-medium text-[var(--error-ink)]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--error-ink)]"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-[#A3A3A3]">
              Inquiries are automatically dispatched to{" "}
              <span className="text-[#F1F1F1] font-medium">
                {CHAPTER_CONTACT_EMAIL}
              </span>
              .
            </p>
            <OchiButton
              type="submit"
              disabled={submitting}
              title={submitting ? "Sending inquiry..." : "Send Inquiry"}
              variant="orange"
              icon={
                submitting ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Send size={15} aria-hidden="true" />
                )
              }
            />
          </div>
        </form>

        {/* Sticky Routed Wing Officer Card linking directly to 3D Pass */}
        <aside
          aria-label="Live routed chapter officer"
          className="xl:sticky xl:top-24 rounded-[20px] border border-[rgba(241,241,241,0.2)] bg-[#181818] p-6 space-y-4"
        >
          <span className="inline-block rounded-full bg-[#13205C] border border-[#FF6B1A]/45 text-[#FF6B1A] px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            Live Routing
          </span>
          <h2 className="font-founders uppercase text-3xl text-[#F1F1F1] leading-none">
            {activeTopic.routedDesk}
          </h2>
          <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
            {activeTopic.scopeSummary}
          </p>

          {routedOfficer && (
            <Link
              href={`/hierarchy?officer=${routedOfficer.id}`}
              className="group/off flex items-center justify-between gap-3 rounded-[14px] border border-white/12 bg-[#111111] p-3.5 transition-colors hover:border-[#FF6B1A]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#212121]">
                  <Image
                    src={routedOfficer.picture}
                    alt={routedOfficer.name}
                    fill
                    sizes="64px"
                    className="object-cover object-top transition-transform duration-500 group-hover/off:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-founders uppercase text-lg leading-none text-[#F1F1F1]">
                    {routedOfficer.name}
                  </p>
                  <p className="mt-1 truncate text-xs font-medium text-[#FF6B1A]">
                    {routedOfficer.shortTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] font-mono text-[#787878]">
                    Inspect 3D Pass
                  </p>
                </div>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[#787878] transition-colors group-hover/off:text-[#FF6B1A]"
                aria-hidden="true"
              />
            </Link>
          )}

          <a
            href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-xs font-semibold text-[#F1F1F1] hover:border-[#FF6B1A]"
          >
            <Mail className="h-4 w-4 text-[#FF6B1A]" aria-hidden="true" />
            <span>{CHAPTER_CONTACT_EMAIL}</span>
          </a>

          <p className="text-xs text-[#787878]">{activeTopic.responseNote}</p>
        </aside>
      </div>
    </section>
  );
}
