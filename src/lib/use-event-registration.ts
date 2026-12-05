import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import { PAYMENT_TREASURY, type ChapterEvent } from "@/data/events";

export interface IssuedPass {
  passCode: string;
  submittedAt: string;
  eventId: string;
  eventName: string;
  trackLabel: string | null;
  feePkr: number;
  paymentStatus: "FREE_CONFIRMED" | "PROOF_SUBMITTED_PENDING_VERIFY";
  fullName: string;
  university: string;
  teamName: string | null;
  gameTag: string | null;
  jazzCashTid: string | null;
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
  onSuccess?: (pass: IssuedPass) => void
) {
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    event.tracks?.[0]?.id ?? ""
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [university, setUniversity] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [teamName, setTeamName] = useState("");
  const [teammates, setTeammates] = useState<string[]>(() =>
    Array.from({ length: Math.max(0, event.maxTeamSize - 1) }, () => "")
  );
  const [gameTag, setGameTag] = useState("");
  const [jazzCashTid, setJazzCashTid] = useState("");
  const [jazzCashSender, setJazzCashSender] = useState("");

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
    try {
      await navigator.clipboard.writeText(PAYMENT_TREASURY.accountNumber);
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    } catch {
      // Clipboard can be unavailable in restricted contexts; ignore quietly.
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (requiresPayment && !proofFile) {
      setErrorMsg(
        "Please upload your NayaPay payment confirmation screenshot before submitting."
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
      payload.set("university", university.trim());
      payload.set("rollNumber", rollNumber.trim());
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
        payload.set("jazzCashTid", jazzCashTid.trim());
        payload.set("jazzCashSender", jazzCashSender.trim());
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

  const downloadPassJson = () => {
    if (!issuedPass) return;
    const blob = new Blob([JSON.stringify(issuedPass, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${issuedPass.passCode}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetForAnother = () => {
    setIssuedPass(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setRollNumber("");
    setTeamName("");
    setGameTag("");
    setJazzCashTid("");
    setJazzCashSender("");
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
    jazzCashTid,
    setJazzCashTid,
    jazzCashSender,
    setJazzCashSender,
    // payment proof
    proofFile,
    proofPreviewUrl,
    isDragging,
    setIsDragging,
    handleFileSelect,
    handleDrop,
    copiedNumber,
    copyPaymentNumber,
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
    downloadPassJson,
    resetForAnother,
  };
}
