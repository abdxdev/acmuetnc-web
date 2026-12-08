import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import { UET_NEW_CAMPUS_LABEL } from "@/data/contact";
import type { ChapterEvent, PaymentTreasuryConfig } from "@/data/events";
import { emptyPaymentConfig } from "@/lib/gamathon-config-types";
import type { PaymentStatus } from "@/lib/supabase/types";

export interface IssuedPass {
  passCode: string;
  submittedAt: string;
  eventId: string;
  eventName: string;
  trackLabel: string | null;
  feePkr: number;
  paymentStatus: PaymentStatus;
  fullName: string;
  university: string;
  teamName: string | null;
  gameTag: string | null;
  paymentTid: string | null;
  hasProofUpload: boolean;
}

const ALLOWED_PROOF_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

/**
 * State, validation and submission for an event registration form.
 * Posts the same multipart payload to /api/registrations that
 * <EventRegistrationForm /> does, so any presentation can sit on top of it.
 */
export function useEventRegistration(
  event: ChapterEvent,
  onSuccess?: (pass: IssuedPass) => void,
  payment: PaymentTreasuryConfig = emptyPaymentConfig()
) {
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    event.tracks?.[0]?.id ?? ""
  );
  const isUetNewCampusOnly = !event.interUniversity;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [university, setUniversity] = useState(
    isUetNewCampusOnly ? UET_NEW_CAMPUS_LABEL : ""
  );
  const [rollNumber, setRollNumber] = useState("");
  const [teamName, setTeamName] = useState("");
  const [teammates, setTeammates] = useState<string[]>(() =>
    Array.from({ length: Math.max(0, event.maxTeamSize - 1) }, () => "")
  );
  const [gameTag, setGameTag] = useState("");
  const [paymentTid, setPaymentTid] = useState("");
  const [paymentSender, setPaymentSender] = useState("");
  const [campusEligibilityConfirmed, setCampusEligibilityConfirmed] =
    useState(false);

  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [copiedNumber, setCopiedNumber] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [issuedPass, setIssuedPass] = useState<IssuedPass | null>(null);

  useEffect(() => {
    return () => {
      if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    };
  }, [proofPreviewUrl]);

  const activeTrack =
    event.tracks?.find((t) => t.id === selectedTrackId) ?? null;
  const effectiveFeePkr = activeTrack ? activeTrack.feePkr : event.feePkr;
  const isTbd = Boolean(event.feeIsTbd);
  const isFree = !isTbd && effectiveFeePkr <= 0;
  const requiresPayment = !isTbd && effectiveFeePkr > 0;

  const setTeammate = (index: number, value: string) => {
    setTeammates((prev) => prev.map((m, i) => (i === index ? value : m)));
  };

  const handleFileSelect = (file: File | null) => {
    setErrorMsg(null);
    if (!file) {
      if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
      setProofFile(null);
      setProofPreviewUrl(null);
      return;
    }

    if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
      setErrorMsg("Please upload a PNG, JPG, or WebP payment screenshot.");
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setErrorMsg(
        "Screenshot file is larger than 5 MB. Please upload a smaller image."
      );
      return;
    }

    if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    setProofFile(file);
    setProofPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0] ?? null);
  };

  const copyPaymentNumber = async () => {
    if (!payment.accountNumber) return;
    try {
      await navigator.clipboard.writeText(payment.accountNumber);
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    } catch {
      // Clipboard can be unavailable in restricted contexts; ignore quietly.
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isUetNewCampusOnly && rollNumber.trim().length < 3) {
      setErrorMsg(
        "Please enter your UET New Campus registration / roll number (e.g. 2024-CS-412)."
      );
      return;
    }

    if (isUetNewCampusOnly && !campusEligibilityConfirmed) {
      setErrorMsg(
        `Please confirm that ${event.teamMode === "solo" ? "you are an active student" : "you and your squad are active students"} of ${UET_NEW_CAMPUS_LABEL}.`
      );
      return;
    }

    const isPubg = event.slug.toLowerCase().includes("pubg");
    if (isPubg) {
      if (!/^\d{8,12}$/.test(gameTag.trim())) {
        setErrorMsg(
          "Please enter your numeric PUBG Character UID only (8–12 digits, no in-game name)."
        );
        return;
      }
      const invalidMate = teammates
        .map((t) => t.trim())
        .filter(Boolean)
        .some((t) => !/^\d{8,12}$/.test(t));
      if (invalidMate) {
        setErrorMsg(
          "Enter numeric PUBG Character UIDs only for teammates (8–12 digits, no names)."
        );
        return;
      }
    }

    if (requiresPayment && !proofFile) {
      setErrorMsg(
        `Please upload your ${payment.providerName || "payment"} confirmation screenshot before submitting.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.set("eventId", event.id);
      if (activeTrack) payload.set("trackId", activeTrack.id);
      payload.set("fullName", fullName.trim());
      payload.set("email", email.trim());
      payload.set("phone", phone.trim());
      payload.set(
        "university",
        isUetNewCampusOnly ? UET_NEW_CAMPUS_LABEL : university.trim()
      );
      payload.set("rollNumber", rollNumber.trim());
      if (isUetNewCampusOnly) {
        payload.set("campusEligibilityConfirmed", "true");
      }
      if (event.teamMode !== "solo") {
        payload.set("teamName", teamName.trim());
        payload.set(
          "teammates",
          teammates
            .map((t) => t.trim())
            .filter(Boolean)
            .join(", ")
        );
      }
      if (event.requiresGameTag && gameTag.trim()) {
        payload.set("gameTag", gameTag.trim());
      }
      if (requiresPayment) {
        payload.set("paymentTid", paymentTid.trim());
        payload.set("paymentSender", paymentSender.trim());
        if (proofFile) {
          payload.set("paymentProof", proofFile);
        }
      }

      const res = await fetch("/api/registrations", {
        method: "POST",
        body: payload,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "Registration failed. Please check all fields."
        );
        return;
      }

      setIssuedPass(data.pass);
      onSuccess?.(data.pass);
    } catch {
      setErrorMsg(
        "Network error while submitting your registration. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setIssuedPass(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setUniversity(isUetNewCampusOnly ? UET_NEW_CAMPUS_LABEL : "");
    setRollNumber("");
    setTeamName("");
    setGameTag("");
    setPaymentTid("");
    setPaymentSender("");
    setCampusEligibilityConfirmed(false);
    setTeammates(
      Array.from({ length: Math.max(0, event.maxTeamSize - 1) }, () => "")
    );
    handleFileSelect(null);
  };

  return {
    uid,
    fileInputRef,
    // fields
    selectedTrackId,
    setSelectedTrackId,
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    university,
    setUniversity,
    rollNumber,
    setRollNumber,
    teamName,
    setTeamName,
    teammates,
    setTeammate,
    gameTag,
    setGameTag,
    paymentTid,
    setPaymentTid,
    paymentSender,
    setPaymentSender,
    // payment proof
    proofFile,
    proofPreviewUrl,
    isDragging,
    setIsDragging,
    handleFileSelect,
    handleDrop,
    copiedNumber,
    copyPaymentNumber,
    // UET New Campus eligibility
    isUetNewCampusOnly,
    campusEligibilityConfirmed,
    setCampusEligibilityConfirmed,
    // derived pricing
    activeTrack,
    effectiveFeePkr,
    isTbd,
    isFree,
    requiresPayment,
    // submission
    submitting,
    errorMsg,
    issuedPass,
    handleSubmit,
    resetForAnother,
  };
}
