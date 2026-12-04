"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Printer,
  Send,
} from "lucide-react";
import { AcmLogo } from "@/components/acm-logo";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import { OchiButton } from "./rounded-button";

type WingChoice = "tech" | "non-tech" | "media" | "pr";

const WING_CHOICES: {
  id: WingChoice;
  title: string;
  summary: string;
}[] = [
  {
    id: "tech",
    title: "Tech Wing",
    summary: "Robotics, Applied AI, Hackathons, Git labs & Engineering talks",
  },
  {
    id: "non-tech",
    title: "Non-Tech Wing",
    summary: "Event operations, Gamathon arena logistics, décor & hospitality",
  },
  {
    id: "media",
    title: "Creative Media & Design",
    summary: "Photography, motion design, branding posters & photography reels",
  },
  {
    id: "pr",
    title: "PR & Sponsorship",
    summary: "Industry outreach, inter-university liaison & partner decks",
  },
];

interface IssuedApplication {
  memberCode: string;
  wingLabel: string;
  fullName: string;
  email: string;
  rollNumber: string;
  department: string;
  semester: string;
}

export function OchiJoinForm() {
  const [wing, setWing] = useState<WingChoice>("tech");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [motivation, setMotivation] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [issued, setIssued] = useState<IssuedApplication | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wing,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          rollNumber: rollNumber.trim(),
          department: department.trim(),
          semester: semester.trim(),
          portfolioUrl: portfolioUrl.trim(),
          motivation: motivation.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Please review your application fields.");
        return;
      }

      setIssued(data.application);
      setEmailSent(Boolean(data.emailDelivery?.sent));
    } catch {
      setErrorMsg("Network error submitting membership application.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = async () => {
    if (!issued) return;
    try {
      await navigator.clipboard.writeText(issued.memberCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (issued) {
    return (
      <div className="rounded-[16px] border border-[rgba(241,241,241,0.25)] bg-[#181818] p-6 sm:p-10 flex flex-col lg:flex-row items-start justify-between gap-8">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/40 bg-[#10b981]/15 px-3.5 py-1 text-xs font-semibold text-[#34d399]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Application Logged ·{" "}
              {emailSent
                ? `Emailed to ${CHAPTER_CONTACT_EMAIL}`
                : `Routed for ${CHAPTER_CONTACT_EMAIL}`}
            </span>
          </div>

          <h2 className="mt-4 font-founders uppercase text-4xl sm:text-5xl text-[#F1F1F1] leading-none">
            Membership Pass ·{" "}
            <span className="font-mono text-[#FF6B1A] tabular-data">
              {issued.memberCode}
            </span>
          </h2>
          <p className="mt-4 ochi-small text-[#A3A3A3] leading-relaxed">
            Your application to join <strong className="text-[#F1F1F1]">{issued.wingLabel}</strong>{" "}
            is saved. Shortlisted candidates are contacted by the General
            Secretary desk at <span className="text-[#F1F1F1]">{CHAPTER_CONTACT_EMAIL}</span>.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <OchiButton
              onClick={copyCode}
              title={copied ? "Code Copied" : "Copy Membership Code"}
              variant="orange"
              icon={
                copied ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )
              }
            />
            <OchiButton
              onClick={() => window.print()}
              title="Print Pass"
              variant="outline"
              icon={<Printer size={15} aria-hidden="true" />}
            />
          </div>
        </div>

        <div className="w-full max-w-xs rounded-[14px] border border-white/20 bg-[#111111] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <AcmLogo variant="color-light-text" className="h-9 w-auto" />
            <span className="font-mono text-xs font-bold text-[#FF6B1A] tabular-data">
              {issued.memberCode}
            </span>
          </div>
          <dl className="space-y-2.5 text-xs">
            <div>
              <dt className="text-[#787878]">Applicant</dt>
              <dd className="font-semibold text-[#F1F1F1] mt-0.5">
                {issued.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-[#787878]">Wing Preference</dt>
              <dd className="font-semibold text-[#F1F1F1] mt-0.5">
                {issued.wingLabel}
              </dd>
            </div>
            <div>
              <dt className="text-[#787878]">Roll No &amp; Dept</dt>
              <dd className="font-mono text-[#F1F1F1] mt-0.5">
                {issued.rollNumber} · {issued.department} ({issued.semester})
              </dd>
            </div>
          </dl>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[16px] border border-[rgba(241,241,241,0.22)] bg-[#181818] p-6 sm:p-10 space-y-8"
    >
      <fieldset className="space-y-3">
        <legend className="text-xs font-semibold uppercase tracking-widest text-[#A3A3A3]">
          1. Select Chapter Wing *
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {WING_CHOICES.map((choice, idx) => {
            const active = wing === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => setWing(choice.id)}
                aria-pressed={active}
                className={`group text-left rounded-[16px] border p-5 flex flex-col justify-between gap-6 transition-colors duration-300 cursor-pointer ${
                  active
                    ? "border-[#FF6B1A] bg-[#13205C]"
                    : "border-[rgba(241,241,241,0.16)] bg-[#111111] hover:border-[rgba(241,241,241,0.38)]"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`font-mono text-xs tabular-data ${
                      active ? "text-[#FF6B1A] font-bold" : "text-[#787878]"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full transition-colors ${
                      active ? "bg-[#FF6B1A]" : "bg-white/20"
                    }`}
                  />
                </div>
                <div>
                  <p className="font-founders uppercase text-2xl text-[#F1F1F1] leading-none">
                    {choice.title}
                  </p>
                  <p className="mt-2.5 text-xs text-[#A3A3A3] leading-relaxed">
                    {choice.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="join-name"
            className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="join-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Hamza Tariq"
            className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="join-email"
            className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
          >
            Email Address *
          </label>
          <input
            id="join-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@uet.edu.pk"
            className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="join-phone"
            className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
          >
            WhatsApp Number *
          </label>
          <input
            id="join-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 font-mono text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="join-roll"
            className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
          >
            UET Roll Number *
          </label>
          <input
            id="join-roll"
            type="text"
            required
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            placeholder="e.g. 2024-CS-314"
            className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 font-mono text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="join-dept"
            className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
          >
            Department *
          </label>
          <input
            id="join-dept"
            type="text"
            required
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. CS, SE, CE, ME"
            className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="join-sem"
            className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
          >
            Current Semester *
          </label>
          <input
            id="join-sem"
            type="text"
            required
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            placeholder="e.g. 3rd / 5th"
            className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="join-portfolio"
          className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
        >
          GitHub, LinkedIn, or Portfolio Link (Optional)
        </label>
        <input
          id="join-portfolio"
          type="url"
          value={portfolioUrl}
          onChange={(e) => setPortfolioUrl(e.target.value)}
          placeholder="https://github.com/username"
          className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="join-motivation"
          className="block text-xs font-semibold text-[#A3A3A3] mb-1.5"
        >
          Why do you want to join ACM UET New Campus? *
        </label>
        <textarea
          id="join-motivation"
          rows={4}
          required
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Tell us about skills you bring or what events/projects you want to help run in 2026–27..."
          className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none"
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-xs sm:text-sm font-medium text-[var(--error-ink)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
        <p className="text-xs text-[#A3A3A3]">
          Applications are delivered directly to{" "}
          <span className="text-[#F1F1F1] font-medium">
            {CHAPTER_CONTACT_EMAIL}
          </span>
          .
        </p>
        <OchiButton
          type="submit"
          disabled={submitting}
          title={
            submitting ? "Submitting Application..." : "Submit Society Application"
          }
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
  );
}
