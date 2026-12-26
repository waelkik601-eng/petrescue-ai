import { FormEvent, useEffect, useState } from "react";
import { Check, Download, Heart, Share2, X } from "lucide-react";
import { CertificateRecord, DonationTarget } from "../types";

interface DonationModalProps {
  target: DonationTarget | null;
  supporterPetPhotoUrl?: string | null;
  onClose: () => void;
  onAmountSelected: (amountLabel: string, target: DonationTarget) => void;
  onCompleteDonation: (record: CertificateRecord, target: DonationTarget) => void;
  onCertificateShared: (record: CertificateRecord) => void;
}

const PRESET_AMOUNTS = [2, 5, 10];

const DISCLAIMER_TEXT =
  "Simulated donation – prototype demonstration. No real payment has been processed.";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#D4CFC5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

async function renderCertificateCanvas(cert: CertificateRecord): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 860;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Warm paper background
  ctx.fillStyle = "#F9F8F6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer pine frame
  ctx.strokeStyle = "#1F4A3E";
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Inner hairline frame
  ctx.strokeStyle = "#CFC8BC";
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

  // Branding header
  ctx.fillStyle = "#1F4A3E";
  ctx.font = "600 21px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PETRESCUE AI  ·  DIGITAL APPRECIATION CERTIFICATE", canvas.width / 2, 118);

  // Main title
  ctx.fillStyle = "#1C1B18";
  ctx.font = "500 50px Georgia, serif";
  ctx.fillText("Thank you for your kindness", canvas.width / 2, 184);

  // Load both photos in parallel when present
  const [supporterImg, shelterImg] = await Promise.all([
    cert.supporterPetPhotoUrl ? loadImage(cert.supporterPetPhotoUrl) : Promise.resolve(null),
    cert.shelterPetPhotoUrl ? loadImage(cert.shelterPetPhotoUrl) : Promise.resolve(null),
  ]);

  const photoY = 222;
  const photoSize = 188;

  if (supporterImg && shelterImg) {
    const gap = 80;
    const leftX = canvas.width / 2 - photoSize - gap / 2;
    const rightX = canvas.width / 2 + gap / 2;

    drawRoundedCoverImage(ctx, supporterImg, leftX, photoY, photoSize, photoSize, 20);
    drawRoundedCoverImage(ctx, shelterImg, rightX, photoY, photoSize, photoSize, 20);

    // Connector circle with heart
    ctx.fillStyle = "#1F4A3E";
    ctx.beginPath();
    ctx.arc(canvas.width / 2, photoY + photoSize / 2, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 22px sans-serif";
    ctx.fillText("♥", canvas.width / 2, photoY + photoSize / 2 + 8);

    // Captions under photos
    ctx.fillStyle = "#5C5952";
    ctx.font = "500 16px sans-serif";
    ctx.fillText("Your uploaded pet", leftX + photoSize / 2, photoY + photoSize + 26);
    ctx.fillText(cert.targetLabel, rightX + photoSize / 2, photoY + photoSize + 26);
  } else if (shelterImg) {
    const centerX = canvas.width / 2 - photoSize / 2;
    drawRoundedCoverImage(ctx, shelterImg, centerX, photoY, photoSize, photoSize, 20);
    ctx.fillStyle = "#5C5952";
    ctx.font = "500 16px sans-serif";
    ctx.fillText(cert.targetLabel, canvas.width / 2, photoY + photoSize + 26);
  } else if (supporterImg) {
    const centerX = canvas.width / 2 - photoSize / 2;
    drawRoundedCoverImage(ctx, supporterImg, centerX, photoY, photoSize, photoSize, 20);
    ctx.fillStyle = "#5C5952";
    ctx.font = "500 16px sans-serif";
    ctx.fillText("Your uploaded pet", canvas.width / 2, photoY + photoSize + 26);
  }

  const textStartY = supporterImg || shelterImg ? 488 : 300;

  // Donor line
  ctx.fillStyle = "#5C5952";
  ctx.font = "400 20px sans-serif";
  ctx.fillText("Awarded with gratitude to", canvas.width / 2, textStartY);

  ctx.fillStyle = "#1F4A3E";
  ctx.font = "600 42px Georgia, serif";
  ctx.fillText(cert.donorName, canvas.width / 2, textStartY + 52);

  // Hairline divider
  ctx.strokeStyle = "#E4E0D8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, textStartY + 78);
  ctx.lineTo(960, textStartY + 78);
  ctx.stroke();

  // Amount & animal / campaign name
  ctx.fillStyle = "#1C1B18";
  ctx.font = "500 25px sans-serif";
  const pledgeText = cert.isMonthly
    ? `$${cert.amount}/month recurring support`
    : `$${cert.amount} simulated contribution`;
  ctx.fillText(`${pledgeText} for ${cert.targetLabel}`, canvas.width / 2, textStartY + 120);

  ctx.fillStyle = "#5C5952";
  ctx.font = "400 18px sans-serif";
  ctx.fillText(
    "Every act of attention helps long-waiting shelter pets move closer to home.",
    canvas.width / 2,
    textStartY + 156
  );

  // Required notice box
  const boxW = 940;
  const boxX = (canvas.width - boxW) / 2;
  const boxY = 678;
  ctx.fillStyle = "#F8F0E7";
  ctx.fillRect(boxX, boxY, boxW, 50);
  ctx.strokeStyle = "#B46927";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, 50);
  ctx.fillStyle = "#8C4F19";
  ctx.font = "600 18px sans-serif";
  ctx.fillText(DISCLAIMER_TEXT, canvas.width / 2, boxY + 32);

  // Footer reference & date
  ctx.fillStyle = "#736E66";
  ctx.font = "400 17px monospace";
  ctx.fillText(
    `Transaction Ref: ${cert.id}   ·   Date: ${cert.issuedDate}   ·   PetRescue AI`,
    canvas.width / 2,
    772
  );

  return canvas;
}

export function DonationModal({
  target,
  supporterPetPhotoUrl,
  onClose,
  onAmountSelected,
  onCompleteDonation,
  onCertificateShared,
}: DonationModalProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | "custom" | "monthly">(5);
  const [customInput, setCustomInput] = useState("15");
  const [donorName, setDonorName] = useState("");
  const [error, setError] = useState("");
  const [certificate, setCertificate] = useState<CertificateRecord | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string>("");

  useEffect(() => {
    setSelectedPreset(5);
    setCustomInput("15");
    setDonorName("");
    setError("");
    setCertificate(null);
    setShareFeedback("");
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

  const handleSelectOption = (option: number | "custom" | "monthly", label: string) => {
    setSelectedPreset(option);
    setError("");
    onAmountSelected(label, target);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!Number.isFinite(resolvedAmount) || resolvedAmount <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }
    setError("");

    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const record: CertificateRecord = {
      id: `PR-SIM-${new Date().getFullYear()}-${randomCode}`,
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
      supporterPetPhotoUrl: supporterPetPhotoUrl ?? null,
      shelterPetPhotoUrl: target.photoUrl,
      shelterPetObjectPosition: target.objectPosition,
      isPetTarget: target.kind === "pet",
    };

    onCompleteDonation(record, target);
    setCertificate(record);
  };

  const handleDownloadPng = async () => {
    if (!certificate || downloading) return;
    setDownloading(true);
    try {
      const canvas = await renderCertificateCanvas(certificate);
      await new Promise<void>((resolve) => {
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.download = `petrescue-certificate-${certificate.id}.png`;
              link.href = url;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.setTimeout(() => URL.revokeObjectURL(url), 1500);
            } else {
              const link = document.createElement("a");
              link.download = `petrescue-certificate-${certificate.id}.png`;
              link.href = canvas.toDataURL("image/png");
              link.click();
            }
            resolve();
          }, "image/png");
        } else {
          const link = document.createElement("a");
          link.download = `petrescue-certificate-${certificate.id}.png`;
          link.href = canvas.toDataURL("image/png");
          link.click();
          resolve();
        }
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleShareCertificate = async () => {
    if (!certificate) return;
    const shareText = `I generated a Digital Appreciation Certificate on PetRescue AI for supporting ${certificate.targetLabel} (${certificate.isMonthly ? "$5/month recurring support" : `$${certificate.amount} simulated contribution`}). Ref: ${certificate.id}. ${DISCLAIMER_TEXT}`;

    try {
      if (typeof navigator.share === "function") {
        // Attempt sharing the PNG file when supported on mobile/desktop browsers
        const canvas = await renderCertificateCanvas(certificate);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob ? canvas.toBlob((b) => resolve(b), "image/png") : resolve(null)
        );
        if (blob && typeof File === "function") {
          const file = new File([blob], `petrescue-${certificate.id}.png`, {
            type: "image/png",
          });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({
              title: `PetRescue AI Certificate — ${certificate.targetLabel}`,
              text: shareText,
              files: [file],
            });
            setShareFeedback("Certificate shared");
            onCertificateShared(certificate);
            window.setTimeout(() => setShareFeedback(""), 3000);
            return;
          }
        }
        await navigator.share({
          title: `PetRescue AI Certificate — ${certificate.targetLabel}`,
          text: shareText,
        });
        setShareFeedback("Certificate shared");
        onCertificateShared(certificate);
        window.setTimeout(() => setShareFeedback(""), 3000);
        return;
      }
    } catch (err) {
      // User dismissed share sheet — do not count as an error or fallback unexpectedly
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
    }

    // Clipboard fallback for desktop browsers without Web Share API
    try {
      await navigator.clipboard.writeText(shareText);
      setShareFeedback("Share link text copied");
      onCertificateShared(certificate);
    } catch {
      setShareFeedback("Ready to share");
      onCertificateShared(certificate);
    }
    window.setTimeout(() => setShareFeedback(""), 3000);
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
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-white border border-[#E4E0D8] shadow-xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E0D8]">
          <div className="flex items-center gap-3.5 min-w-0">
            {!certificate && target.photoUrl && (
              <img
                src={target.photoUrl}
                alt={target.label}
                style={{ objectPosition: target.objectPosition || "center" }}
                className="w-12 h-12 rounded-lg object-cover border border-[#E4E0D8] shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#B46927]">
                Simulated support · prototype
              </p>
              <h2
                id="donation-modal-title"
                className="mt-0.5 font-serif text-2xl sm:text-3xl font-medium text-[#1C1B18] truncate"
              >
                {certificate ? "Digital Appreciation Certificate" : `Support ${target.label}`}
              </h2>
              <p className="mt-0.5 text-xs text-[#5C5952] truncate">{target.sublabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close donation modal"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#5C5952] hover:bg-[#F2EFE9] hover:text-[#1C1B18] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!certificate ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <p className="text-sm font-medium text-[#1C1B18] mb-2.5">
                Choose a simulated contribution
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleSelectOption(amt, `$${amt}`)}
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
                  onClick={() => handleSelectOption("monthly", "$5/mo")}
                  className={`py-3 px-4 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                    selectedPreset === "monthly"
                      ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                      : "bg-[#F9F8F6] text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                  }`}
                >
                  $5/month recurring support
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectOption("custom", "Custom")}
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
                Your name for the certificate (optional)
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

            {supporterPetPhotoUrl && (
              <div className="flex items-center gap-3 rounded-lg bg-[#EBF1EF] border border-[#C9DBD5] px-3.5 py-2.5 text-xs text-[#1F4A3E]">
                <img
                  src={supporterPetPhotoUrl}
                  alt="Your uploaded pet"
                  className="w-9 h-9 rounded-md object-cover border border-[#C9DBD5] shrink-0"
                />
                <span>
                  Your uploaded pet photo will appear alongside {target.label} on the Digital
                  Appreciation Certificate.
                </span>
              </div>
            )}

            <p className="text-xs text-[#736E66] leading-relaxed">{DISCLAIMER_TEXT}</p>

            {error && <p className="text-xs font-medium text-[#9A3412]">{error}</p>}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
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
                  ? "Complete $5/month Support"
                  : `Complete $${Number.isFinite(resolvedAmount) && resolvedAmount > 0 ? resolvedAmount : 0} Support`}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            {/* Live Certificate Card Preview */}
            <div className="rounded-xl border-2 border-[#1F4A3E] bg-[#F9F8F6] p-5 sm:p-7 text-center space-y-4">
              <p className="text-[11px] font-semibold tracking-wider text-[#1F4A3E]">
                PETRESCUE AI · DIGITAL APPRECIATION CERTIFICATE
              </p>

              {/* Supporter & Shelter Pet Photos */}
              {(certificate.supporterPetPhotoUrl || certificate.shelterPetPhotoUrl) && (
                <div className="flex items-center justify-center gap-3 sm:gap-5 py-1">
                  {certificate.supporterPetPhotoUrl && (
                    <figure className="flex flex-col items-center gap-1.5">
                      <img
                        src={certificate.supporterPetPhotoUrl}
                        alt="Supporter uploaded pet"
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-[#CFC9BE] bg-[#EFECE6]"
                      />
                      <figcaption className="text-[11px] font-medium text-[#5C5952]">
                        Your uploaded pet
                      </figcaption>
                    </figure>
                  )}

                  {certificate.supporterPetPhotoUrl && certificate.shelterPetPhotoUrl && (
                    <div
                      className="w-8 h-8 rounded-full bg-[#1F4A3E] text-white flex items-center justify-center shrink-0 mb-5"
                      aria-hidden="true"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </div>
                  )}

                  {certificate.shelterPetPhotoUrl && (
                    <figure className="flex flex-col items-center gap-1.5">
                      <img
                        src={certificate.shelterPetPhotoUrl}
                        alt={certificate.targetLabel}
                        style={{
                          objectPosition: certificate.shelterPetObjectPosition || "center",
                        }}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-[#CFC9BE] bg-[#EFECE6]"
                      />
                      <figcaption className="text-[11px] font-medium text-[#5C5952] max-w-[120px] truncate">
                        {certificate.targetLabel}
                      </figcaption>
                    </figure>
                  )}
                </div>
              )}

              <div>
                <p className="text-xs text-[#5C5952]">Presented with gratitude to</p>
                <p className="mt-1 font-serif text-3xl font-medium text-[#1C1B18]">
                  {certificate.donorName}
                </p>
              </div>

              <div className="w-24 h-px bg-[#CFC9BE] mx-auto" />

              <div className="space-y-1">
                <p className="text-sm sm:text-base text-[#1C1B18]">
                  <span className="font-semibold tabular-nums">
                    {certificate.isMonthly
                      ? `$${certificate.amount}/month recurring support`
                      : `$${certificate.amount} simulated contribution`}
                  </span>{" "}
                  for <span className="font-semibold">{certificate.targetLabel}</span>
                </p>
                <p className="text-xs text-[#5C5952] max-w-md mx-auto leading-relaxed">
                  Thank you for helping long-waiting shelter pets be seen and supported. Every
                  share amplifies their chance of finding a loving home.
                </p>
              </div>

              <div className="rounded-md bg-[#F8F0E7] border border-[#B46927]/50 px-3.5 py-2 text-xs font-medium text-[#8C4F19]">
                {DISCLAIMER_TEXT}
              </div>

              <p className="font-mono text-[11px] text-[#736E66] tabular-nums">
                Ref: {certificate.id} · {certificate.issuedDate} · PetRescue AI
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloading}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] disabled:opacity-70 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {downloading ? "Preparing PNG..." : "Download Certificate"}
              </button>
              <button
                type="button"
                onClick={handleShareCertificate}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-md border border-[#E4E0D8] bg-white text-sm font-medium text-[#1C1B18] hover:border-[#1F4A3E] transition-colors cursor-pointer"
              >
                {shareFeedback ? (
                  <Check className="w-4 h-4 text-[#1F4A3E]" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                {shareFeedback || "Share Certificate"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
