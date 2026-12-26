import { FormEvent, useEffect, useState } from "react";
import { Check, Copy, Download, Heart, X } from "lucide-react";
import { CertificateRecord, DonationTarget } from "../types";

interface DonationModalProps {
  target: DonationTarget | null;
  onClose: () => void;
  onCompleteDonation: (record: CertificateRecord, target: DonationTarget) => void;
}

const PRESET_AMOUNTS = [2, 5, 10];

function downloadCertificatePng(cert: CertificateRecord) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background paper
  ctx.fillStyle = "#F9F8F6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer frame
  ctx.strokeStyle = "#1F4A3E";
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

  // Inner hairline frame
  ctx.strokeStyle = "#C9C3B8";
  ctx.lineWidth = 2;
  ctx.strokeRect(62, 62, canvas.width - 124, canvas.height - 124);

  // Top label
  ctx.fillStyle = "#1F4A3E";
  ctx.font = "600 22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PETRESCUE AI  ·  DIGITAL APPRECIATION CERTIFICATE", canvas.width / 2, 138);

  // Main heading
  ctx.fillStyle = "#1C1B18";
  ctx.font = "500 54px Georgia, serif";
  ctx.fillText("Thank you for caring", canvas.width / 2, 224);

  // Subheading
  ctx.fillStyle = "#5C5952";
  ctx.font = "400 24px sans-serif";
  ctx.fillText("This prototype certificate recognizes", canvas.width / 2, 290);

  // Donor name
  ctx.fillStyle = "#1F4A3E";
  ctx.font = "600 44px Georgia, serif";
  ctx.fillText(cert.donorName, canvas.width / 2, 360);

  // Divider
  ctx.strokeStyle = "#E4E0D8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 398);
  ctx.lineTo(880, 398);
  ctx.stroke();

  // Amount & target
  ctx.fillStyle = "#1C1B18";
  ctx.font = "500 28px sans-serif";
  const pledgeText = cert.isMonthly
    ? `$${cert.amount}/month steady care pledge`
    : `$${cert.amount} simulated one-time pledge`;
  ctx.fillText(`${pledgeText} for ${cert.targetLabel}`, canvas.width / 2, 456);

  ctx.fillStyle = "#5C5952";
  ctx.font = "400 21px sans-serif";
  ctx.fillText(cert.targetSublabel, canvas.width / 2, 496);

  // Prototype disclaimer badge box
  ctx.fillStyle = "#F8F0E7";
  ctx.fillRect(340, 540, 520, 54);
  ctx.strokeStyle = "#B46927";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(340, 540, 520, 54);
  ctx.fillStyle = "#8C4F19";
  ctx.font = "600 20px sans-serif";
  ctx.fillText("SIMULATED DONATION - PROTOTYPE", canvas.width / 2, 574);

  // Footer metadata
  ctx.fillStyle = "#736E66";
  ctx.font = "400 18px monospace";
  ctx.fillText(
    `Ref: ${cert.id}  ·  Issued: ${cert.issuedDate}  ·  No payment charged`,
    canvas.width / 2,
    654
  );

  const link = document.createElement("a");
  link.download = `petrescue-certificate-${cert.id}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function DonationModal({
  target,
  onClose,
  onCompleteDonation,
}: DonationModalProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | "custom" | "monthly">(5);
  const [customInput, setCustomInput] = useState("15");
  const [donorName, setDonorName] = useState("");
  const [error, setError] = useState("");
  const [certificate, setCertificate] = useState<CertificateRecord | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedPreset(5);
    setCustomInput("15");
    setDonorName("");
    setError("");
    setCertificate(null);
    setCopied(false);
  }, [target?.id, target?.kind]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const resolvedAmount =
    selectedPreset === "monthly"
      ? 5
      : selectedPreset === "custom"
        ? Number(customInput)
        : selectedPreset;
  const isMonthly = selectedPreset === "monthly";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!Number.isFinite(resolvedAmount) || resolvedAmount <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }
    setError("");

    const record: CertificateRecord = {
      id: `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      donorName: donorName.trim() || "Kind Supporter",
      targetLabel: target.label,
      targetSublabel: target.sublabel,
      amount: Math.round(resolvedAmount * 100) / 100,
      isMonthly,
      issuedDate: new Date().toLocaleDateString("en-MY", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    };

    onCompleteDonation(record, target);
    setCertificate(record);
  };

  const handleCopyShare = async () => {
    if (!certificate) return;
    const shareText = `I generated a Digital Appreciation Certificate on PetRescue AI for supporting ${certificate.targetLabel} (${certificate.isMonthly ? "$5/month steady care" : `$${certificate.amount}`}). Simulated donation - prototype.`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1B18]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl bg-white border border-[#E4E0D8] shadow-xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E0D8]">
          <div>
            <p className="text-xs font-medium text-[#B46927]">
              Simulated donation - prototype
            </p>
            <h2
              id="donation-modal-title"
              className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#1C1B18]"
            >
              {certificate ? "Digital Appreciation Certificate" : `Support ${target.label}`}
            </h2>
            <p className="mt-1 text-xs text-[#5C5952]">{target.sublabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close donation modal"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#5C5952] hover:bg-[#F2EFE9] hover:text-[#1C1B18] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!certificate ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <p className="text-sm font-medium text-[#1C1B18] mb-2.5">
                Choose a simulated amount
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedPreset(amt)}
                    className={`py-3 rounded-md border text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                      selectedPreset === amt
                        ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                        : "bg-[#F9F8F6] text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                    }`}
                  >
                    ${amt}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPreset("monthly")}
                  className={`py-3 px-4 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                    selectedPreset === "monthly"
                      ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                      : "bg-[#F9F8F6] text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                  }`}
                >
                  $5/month steady care
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPreset("custom")}
                  className={`py-3 px-4 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                    selectedPreset === "custom"
                      ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                      : "bg-[#F9F8F6] text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                  }`}
                >
                  Custom amount
                </button>
              </div>

              {selectedPreset === "custom" && (
                <div className="mt-3 relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#736E66]">
                    $
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter custom amount"
                    aria-label="Custom simulated donation amount"
                    className="w-full pl-8 pr-4 py-2.5 rounded-md border border-[#E4E0D8] bg-white text-sm text-[#1C1B18] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="donor-name-input"
                className="block text-sm font-medium text-[#1C1B18] mb-1.5"
              >
                Name for appreciation certificate (optional)
              </label>
              <input
                id="donor-name-input"
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Kind Supporter"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-sm text-[#1C1B18] placeholder:text-[#736E66] focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
              />
            </div>

            <p className="text-xs text-[#736E66] leading-relaxed">
              No card details are collected and no money is charged. Completing this step records
              a demo pledge locally and creates a shareable Digital Appreciation Certificate.
            </p>

            {error && <p className="text-xs font-medium text-[#9A3412]">{error}</p>}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#5C5952] hover:text-[#1C1B18] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4" />
                {isMonthly
                  ? "Simulate $5/month Support"
                  : `Simulate $${Number.isFinite(resolvedAmount) && resolvedAmount > 0 ? resolvedAmount : 0} Support`}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            {/* Certificate Preview */}
            <div className="rounded-xl border-2 border-[#1F4A3E] bg-[#F9F8F6] p-6 text-center space-y-3">
              <p className="text-[11px] font-semibold tracking-wider text-[#1F4A3E]">
                PETRESCUE AI · CERTIFICATE OF APPRECIATION
              </p>
              <p className="text-xs text-[#5C5952]">Presented in gratitude to</p>
              <p className="font-serif text-3xl font-medium text-[#1C1B18]">
                {certificate.donorName}
              </p>
              <div className="w-24 h-px bg-[#CFC9BE] mx-auto my-2" />
              <p className="text-sm text-[#1C1B18]">
                <span className="font-semibold tabular-nums">
                  {certificate.isMonthly
                    ? `$${certificate.amount}/month steady care`
                    : `$${certificate.amount}`}
                </span>{" "}
                for <span className="font-semibold">{certificate.targetLabel}</span>
              </p>
              <p className="text-xs text-[#5C5952]">{certificate.targetSublabel}</p>
              <div className="pt-2">
                <span className="inline-block px-3 py-1 rounded bg-[#F8F0E7] border border-[#B46927]/50 text-xs font-semibold text-[#8C4F19]">
                  Simulated donation - prototype
                </span>
              </div>
              <p className="pt-2 font-mono text-[11px] text-[#736E66] tabular-nums">
                Ref: {certificate.id} · Issued {certificate.issuedDate}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md border border-[#E4E0D8] bg-white text-sm font-medium text-[#1C1B18] hover:border-[#1F4A3E] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#1F4A3E]" /> : <Copy className="w-4 h-4" />}
                {copied ? "Share text copied" : "Copy share text"}
              </button>
              <button
                type="button"
                onClick={() => downloadCertificatePng(certificate)}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PNG certificate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
