import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Heart, ImagePlus, Loader2, RotateCcw, SlidersHorizontal, Upload } from "lucide-react";
import {
  AnimalSpecies,
  CoatColorOption,
  CoatPatternOption,
  MatchAnalysis,
  ShelterAnimal,
} from "../types";
import { formatAgeMonths } from "../data/seedData";
import {
  COAT_COLOR_OPTIONS,
  COAT_PATTERN_OPTIONS,
  runLocalTraitMatch,
} from "../utils/localMatch";
import { CoatPortrait } from "./CoatPortrait";

interface PetMatcherProps {
  animals: ShelterAnimal[];
  onSelectAnimal: (animal: ShelterAnimal, matchReason?: string, matchScore?: number) => void;
  onSupportAnimal: (animal: ShelterAnimal) => void;
  onPhotoUploaded?: (dataUrl: string | null) => void;
  onMatchCompleted?: (source: "gemini" | "local", matchCount: number) => void;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const RATE_LIMIT_MAX = 5;
const RATE_WINDOW_MS = 60_000;

function compressImageToBase64(
  file: File
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image file."));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => {
        resolve({
          base64: dataUrl.split(",")[1] ?? "",
          mimeType: file.type || "image/jpeg",
          previewUrl: dataUrl,
        });
      };
      img.onload = () => {
        const maxSide = 1280;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            base64: dataUrl.split(",")[1] ?? "",
            mimeType: file.type || "image/jpeg",
            previewUrl: dataUrl,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL("image/jpeg", 0.86);
        resolve({
          base64: compressedUrl.split(",")[1] ?? "",
          mimeType: "image/jpeg",
          previewUrl: dataUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function PetMatcher({
  animals,
  onSelectAnimal,
  onSupportAnimal,
  onPhotoUploaded,
  onMatchCompleted,
}: PetMatcherProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"photo" | "local">("photo");
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<MatchAnalysis | null>(null);

  // Friendly client-side rolling 5/min counter mirror
  const [recentCalls, setRecentCalls] = useState<number[]>([]);
  const [remainingServer, setRemainingServer] = useState<number | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  // Interactive local fallback controls
  const [localType, setLocalType] = useState<AnimalSpecies>("cat");
  const [localColor, setLocalColor] = useState<CoatColorOption>("Golden");
  const [localPattern, setLocalPattern] = useState<CoatPatternOption>("Tabby");

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const pruneCalls = () => {
    const now = Date.now();
    return recentCalls.filter((ts) => now - ts < RATE_WINDOW_MS);
  };

  const activeCallsCount = pruneCalls().length;
  const displayedRemaining =
    remainingServer !== null ? remainingServer : Math.max(0, RATE_LIMIT_MAX - activeCallsCount);

  const runFallbackMatching = (
    type: AnimalSpecies = localType,
    color: CoatColorOption = localColor,
    pattern: CoatPatternOption = localPattern
  ) => {
    const localResult = runLocalTraitMatch(animals, type, color, pattern);
    setResult(localResult);
    onMatchCompleted?.("local", localResult.matches.length);
  };

  const handleFile = async (file: File) => {
    setNotice(null);
    setResult(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setNotice("Please select a JPEG, PNG, WebP, or GIF image of a dog or cat.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setNotice("Please select an image smaller than 15 MB.");
      return;
    }

    try {
      const processed = await compressImageToBase64(file);
      setPreviewUrl(processed.previewUrl);
      setImagePayload({ base64: processed.base64, mimeType: processed.mimeType });
      setFileName(file.name);
      setMode("photo");
      onPhotoUploaded?.(processed.previewUrl);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not process image.");
    }
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setImagePayload(null);
    setFileName("");
    setResult(null);
    setNotice(null);
    onPhotoUploaded?.(null);
  };

  const handleAnalyze = async () => {
    if (!imagePayload) return;

    const validCalls = pruneCalls();
    if (validCalls.length >= RATE_LIMIT_MAX) {
      const waitSec = Math.max(
        1,
        Math.ceil((RATE_WINDOW_MS - (Date.now() - validCalls[0])) / 1000)
      );
      setCooldownSeconds(waitSec);
      setRemainingServer(0);
      setNotice(
        `Friendly rate limit reached (5 photo analyses per minute). Please wait ${waitSec}s — we switched you to the interactive local trait matcher below so you can keep matching.`
      );
      setMode("local");
      runFallbackMatching();
      return;
    }

    setLoading(true);
    setNotice(null);
    setRecentCalls([...validCalls, Date.now()]);

    try {
      const response = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imagePayload.base64,
          mimeType: imagePayload.mimeType,
          animals: animals.map((a) => ({
            id: a.id,
            name: a.name,
            type: a.type,
            coatColor: a.coatColor,
            coatPattern: a.coatPattern,
            ageMonths: a.ageMonths,
            state: a.state,
            waitingLabel: a.waitingLabel,
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (typeof data.remaining === "number") {
        setRemainingServer(data.remaining);
      }

      if (!response.ok) {
        if (response.status === 429 && typeof data.retryAfterSeconds === "number") {
          setCooldownSeconds(data.retryAfterSeconds);
        }
        throw new Error(
          data.error ||
            "Photo analysis is temporarily unavailable. Switched to local trait matching."
        );
      }

      setResult({
        ...data.analysis,
        source: "gemini",
        modelLabel: data.model || "gemini-3.5-flash-lite",
      });
      onMatchCompleted?.("gemini", Array.isArray(data.analysis?.matches) ? data.analysis.matches.length : 0);
    } catch (err) {
      const rawMessage =
        err instanceof Error ? err.message : "";
      const lower = rawMessage.toLowerCase();
      const friendlyFallback =
        !rawMessage ||
        lower.includes("404") ||
        lower.includes("not_found") ||
        lower.includes("not found") ||
        lower.includes("models/") ||
        lower.includes("{")
          ? "AI photo matching is temporarily unavailable right now. Local matching is now active so you can match by species, coat color, and pattern."
          : rawMessage;
      setNotice(friendlyFallback);
      // Automatic fallback to interactive local trait matching
      setMode("local");
      runFallbackMatching();
    } finally {
      setLoading(false);
    }
  };

  const handleLocalChange = (
    nextType: AnimalSpecies,
    nextColor: CoatColorOption,
    nextPattern: CoatPatternOption
  ) => {
    setLocalType(nextType);
    setLocalColor(nextColor);
    setLocalPattern(nextPattern);
    runFallbackMatching(nextType, nextColor, nextPattern);
  };

  const animalById = new Map(animals.map((a) => [a.id, a]));

  return (
    <section
      id="find-match"
      className="py-16 lg:py-20 bg-white border-y border-[#E4E0D8]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1F4A3E] mb-2">Find a Match</p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#1C1B18] text-balance">
              Match by photo or coat traits
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5C5952]">
              Photo analysis uses Gemini (<span className="font-mono text-sm">gemini-3.5-flash-lite</span>)
              with an automatic local fallback (Type: 40 pts · Coat Color: 35 pts · Pattern: 25 pts).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Matching mode"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFECE6] self-start"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === "photo"}
              onClick={() => setMode("photo")}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === "photo"
                  ? "bg-white text-[#1C1B18] shadow-sm"
                  : "text-[#5C5952] hover:text-[#1C1B18]"
              }`}
            >
              Photo Match (AI)
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === "local"}
              onClick={() => {
                setMode("local");
                if (!result || result.source !== "local") {
                  runFallbackMatching();
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === "local"
                  ? "bg-white text-[#1C1B18] shadow-sm"
                  : "text-[#5C5952] hover:text-[#1C1B18]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Local Matcher
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-6 rounded-lg bg-[#F8F0E7] border border-[#E5C9AE] p-4 flex items-start gap-3 text-sm text-[#6E3F16]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B46927]" />
            <p>{notice}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left controls column */}
          <div className="lg:col-span-5 space-y-5">
            {mode === "photo" ? (
              <>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={onInputChange}
                  className="hidden"
                  aria-label="Upload pet photo"
                />

                {!previewUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    onClick={() => inputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        inputRef.current?.click();
                      }
                    }}
                    className={`rounded-xl border border-dashed p-10 min-h-[290px] flex flex-col items-center justify-center text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E] ${
                      dragging
                        ? "border-[#1F4A3E] bg-[#EBF1EF]"
                        : "border-[#CFC9BE] bg-[#F9F8F6] hover:border-[#1F4A3E]/60 hover:bg-[#F2EFE9]/60"
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-white border border-[#E4E0D8] flex items-center justify-center text-[#1F4A3E] mb-4">
                      <ImagePlus className="w-6 h-6" />
                    </div>
                    <p className="text-base font-semibold text-[#1C1B18]">
                      Drop a cat or dog photo here
                    </p>
                    <p className="mt-1.5 text-sm text-[#5C5952] max-w-xs">
                      JPEG, PNG, or WebP. Analyzed once, never stored.
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white border border-[#E4E0D8] text-sm font-medium text-[#1C1B18]">
                      <Upload className="w-4 h-4 text-[#1F4A3E]" />
                      Choose Photo
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl overflow-hidden border border-[#E4E0D8] bg-[#EFECE6] aspect-[4/3]">
                      <img
                        src={previewUrl}
                        alt="Uploaded pet preview for matching"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 text-xs text-[#5C5952]">
                      <span className="truncate">{fileName}</span>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 font-medium text-[#1C1B18] hover:text-[#1F4A3E] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Change photo
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={loading || cooldownSeconds > 0}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] disabled:opacity-65 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing photo with Gemini...
                        </>
                      ) : cooldownSeconds > 0 ? (
                        <>Wait {cooldownSeconds}s (rate limit)</>
                      ) : (
                        <>
                          Analyze & Find Top 3 Matches
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-[#736E66] pt-1">
                  <span className="tabular-nums">
                    Friendly limit: {displayedRemaining} of {RATE_LIMIT_MAX} AI checks left this minute
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("local");
                      runFallbackMatching();
                    }}
                    className="font-medium text-[#1F4A3E] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Use local matcher
                  </button>
                </div>
              </>
            ) : (
              /* Interactive local fallback buttons */
              <div className="rounded-xl border border-[#E4E0D8] bg-[#F9F8F6] p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#1C1B18]">
                      Local trait matcher
                    </h3>
                    <p className="mt-1 text-xs text-[#5C5952]">
                      Instant browser scoring with no API call required: Type 40 pts · Coat Color 35 pts · Pattern 25 pts.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F4A3E] bg-[#EBF1EF] px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Local matching active
                  </span>
                </div>

                {/* Type selector (40 pts) */}
                <div>
                  <p className="text-xs font-medium text-[#1C1B18] mb-2">
                    1. Species <span className="text-[#736E66] font-normal">(40 pts)</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["cat", "dog"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleLocalChange(t, localColor, localPattern)}
                        className={`py-2.5 px-4 text-sm font-medium rounded-md border transition-colors cursor-pointer ${
                          localType === t
                            ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                            : "bg-white text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                        }`}
                      >
                        {t === "cat" ? "Cat" : "Dog"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Coat Color selector (35 pts) */}
                <div>
                  <p className="text-xs font-medium text-[#1C1B18] mb-2">
                    2. Coat color <span className="text-[#736E66] font-normal">(35 pts)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COAT_COLOR_OPTIONS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => handleLocalChange(localType, color, localPattern)}
                        className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          localColor === color
                            ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                            : "bg-white text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pattern selector (25 pts) */}
                <div>
                  <p className="text-xs font-medium text-[#1C1B18] mb-2">
                    3. Coat pattern <span className="text-[#736E66] font-normal">(25 pts)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COAT_PATTERN_OPTIONS.map((pattern) => (
                      <button
                        key={pattern}
                        type="button"
                        onClick={() => handleLocalChange(localType, localColor, pattern)}
                        className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          localPattern === pattern
                            ? "bg-[#1F4A3E] text-white border-[#1F4A3E]"
                            : "bg-white text-[#1C1B18] border-[#E4E0D8] hover:border-[#1F4A3E]"
                        }`}
                      >
                        {pattern}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => runFallbackMatching()}
                  className="w-full py-2.5 px-4 rounded-md bg-[#1C1B18] text-white text-sm font-medium hover:bg-[#33312C] transition-colors cursor-pointer"
                >
                  Update Top 3 Matches
                </button>
              </div>
            )}
          </div>

          {/* Results column */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="rounded-xl border border-[#E4E0D8] bg-[#F9F8F6] p-8 min-h-[290px] flex flex-col items-center justify-center text-center">
                <Loader2 className="w-7 h-7 text-[#1F4A3E] animate-spin mb-4" />
                <p className="font-serif text-xl text-[#1C1B18]">
                  Analyzing photo against {animals.length} dataset profiles
                </p>
                <p className="mt-2 text-sm text-[#5C5952] max-w-md">
                  Checking visible species, coat color, and markings with gemini-3.5-flash-lite.
                </p>
              </div>
            ) : !result ? (
              <div className="rounded-xl border border-[#E4E0D8] bg-[#F9F8F6] p-8 min-h-[290px] flex flex-col justify-center">
                <h3 className="font-serif text-2xl font-medium text-[#1C1B18]">
                  Transparent 100-point scoring
                </h3>
                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                  <div className="pt-3 border-t border-[#E4E0D8]">
                    <dt className="font-semibold text-[#1C1B18] tabular-nums">Type · 40 pts</dt>
                    <dd className="mt-1 text-[#5C5952] leading-relaxed">
                      Matches cat to cat or dog to dog across the active roster.
                    </dd>
                  </div>
                  <div className="pt-3 border-t border-[#E4E0D8]">
                    <dt className="font-semibold text-[#1C1B18] tabular-nums">Coat Color · 35 pts</dt>
                    <dd className="mt-1 text-[#5C5952] leading-relaxed">
                      Full points for exact color, partial points for closely related coat families.
                    </dd>
                  </div>
                  <div className="pt-3 border-t border-[#E4E0D8]">
                    <dt className="font-semibold text-[#1C1B18] tabular-nums">Pattern · 25 pts</dt>
                    <dd className="mt-1 text-[#5C5952] leading-relaxed">
                      Compares solid, tabby, bicolor, spotted, or mixed markings.
                    </dd>
                  </div>
                </dl>
                <p className="mt-6 text-xs text-[#736E66]">
                  No medical conditions or rescue stories are ever inferred or invented.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#E4E0D8] bg-[#F9F8F6] p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E4E0D8]">
                    <h3 className="font-serif text-xl font-medium text-[#1C1B18]">
                      Match summary
                    </h3>
                    <span className="text-xs font-medium text-[#1F4A3E]">
                      {result.source === "gemini"
                        ? `Source: ${result.modelLabel ?? "gemini-3.5-flash-lite"}`
                        : "Local matching active · Instant browser score"}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#1C1B18]">{result.summary}</p>
                  {result.detectedType !== "other" && (
                    <p className="mt-3 text-xs text-[#5C5952]">
                      Observed traits: {result.detectedType === "cat" ? "Cat" : "Dog"} ·{" "}
                      {result.coatColor} · {result.coatPattern}
                      {result.estimatedAge ? ` · ${result.estimatedAge}` : ""}
                    </p>
                  )}
                </div>

                {result.matches.length > 0 ? (
                  <div className="space-y-4">
                    <h4 className="font-serif text-xl font-medium text-[#1C1B18]">
                      Top {result.matches.length} matches
                    </h4>

                    {result.matches.map((match) => {
                      const animal = animalById.get(match.animalId);
                      if (!animal) return null;
                      return (
                        <article
                          key={match.animalId}
                          className="rounded-xl border border-[#E4E0D8] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#1F4A3E]/50 transition-colors"
                        >
                          <div className="sm:col-span-4 aspect-[4/3] sm:aspect-auto min-h-[150px] bg-[#EFECE6]">
                            <CoatPortrait animal={animal} />
                          </div>
                          <div className="sm:col-span-8 p-5 flex flex-col justify-between gap-3">
                            <div>
                              <div className="flex items-baseline justify-between gap-3">
                                <h5 className="font-serif text-xl font-medium text-[#1C1B18]">
                                  {animal.name}
                                </h5>
                                <span className="text-sm font-semibold text-[#1F4A3E] tabular-nums whitespace-nowrap shrink-0">
                                  {match.matchScore}/100 pts
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-[#5C5952] tabular-nums">
                                {animal.coatColor} · {animal.coatPattern} ·{" "}
                                {formatAgeMonths(animal.ageMonths)} · {animal.shelterLabel}
                              </p>
                              <p className="mt-2.5 text-sm leading-relaxed text-[#1C1B18]">
                                {match.explanation}
                              </p>
                              {typeof match.typePoints === "number" && (
                                <p className="mt-2 text-xs font-mono text-[#736E66] tabular-nums">
                                  Type {match.typePoints}/40 · Color {match.colorPoints}/35 · Pattern{" "}
                                  {match.patternPoints}/25
                                </p>
                              )}
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => onSupportAnimal(animal)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5952] hover:text-[#1F4A3E] cursor-pointer"
                              >
                                <Heart className="w-3.5 h-3.5" />
                                Support {animal.name}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectAnimal(animal, match.explanation, match.matchScore)
                                }
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F4A3E] hover:text-[#16362D] hover:underline underline-offset-4 cursor-pointer"
                              >
                                Meet {animal.name}
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[#5C5952]">
                    No matching cat or dog detected. Try another photo or switch to the local trait
                    matcher buttons.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
