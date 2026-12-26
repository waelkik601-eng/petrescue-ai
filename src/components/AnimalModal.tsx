import { FormEvent, useEffect, useState } from "react";
import { Check, Heart, MapPin, X } from "lucide-react";
import { ShelterAnimal } from "../types";
import { formatAgeMonths } from "../data/seedData";
import { CoatPortrait } from "./CoatPortrait";

interface AnimalModalProps {
  animal: ShelterAnimal | null;
  matchReason?: string;
  matchScore?: number;
  onClose: () => void;
  onSupportAnimal: (animal: ShelterAnimal) => void;
}

export function AnimalModal({
  animal,
  matchReason,
  matchScore,
  onClose,
  onSupportAnimal,
}: AnimalModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName("");
    setEmail("");
    setNote("");
    setSubmitted(false);
    setError("");
  }, [animal?.id]);

  useEffect(() => {
    if (!animal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [animal, onClose]);

  if (!animal) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1B18]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="animal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-[#E4E0D8] shadow-xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Portrait side */}
        <div className="md:col-span-5 relative min-h-[260px] md:min-h-full bg-[#EFECE6]">
          <CoatPortrait animal={animal} />
        </div>

        {/* Content side */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#5C5952] mb-1">
                {animal.type === "cat" ? "Cat" : "Dog"} · {animal.filename} ·{" "}
                {animal.waitingLabel}
              </p>
              <h2
                id="animal-modal-title"
                className="font-serif text-3xl font-medium text-[#1C1B18]"
              >
                {animal.name}
              </h2>
              <p className="mt-1 text-sm text-[#5C5952] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0 text-[#736E66]" />
                <span>{animal.shelterLabel}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close animal details"
              className="w-9 h-9 rounded-md flex items-center justify-center text-[#5C5952] hover:bg-[#F2EFE9] hover:text-[#1C1B18] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {matchReason && (
            <div className="rounded-lg bg-[#EBF1EF] border border-[#C9DBD5] p-4">
              <p className="text-xs font-semibold text-[#1F4A3E] mb-1">
                Match explanation
                {typeof matchScore === "number" ? ` · ${matchScore}/100 pts` : ""}
              </p>
              <p className="text-sm leading-relaxed text-[#1C1B18]">{matchReason}</p>
            </div>
          )}

          <p className="text-sm leading-relaxed text-[#5C5952]">{animal.datasetNote}</p>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 py-4 border-y border-[#E4E0D8] text-sm">
            <div>
              <dt className="text-xs text-[#736E66]">Coat color & pattern</dt>
              <dd className="mt-0.5 font-medium text-[#1C1B18]">
                {animal.coatColor} · {animal.coatPattern}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#736E66]">Age in dataset</dt>
              <dd className="mt-0.5 font-medium text-[#1C1B18] tabular-nums">
                {formatAgeMonths(animal.ageMonths)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#736E66]">State</dt>
              <dd className="mt-0.5 font-medium text-[#1C1B18]">{animal.state}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#736E66]">Dataset status</dt>
              <dd className="mt-0.5 font-medium text-[#1C1B18]">
                {animal.adoptionSpeed === 4 ? "AdoptionSpeed 4 (100+ days)" : `AdoptionSpeed ${animal.adoptionSpeed ?? "N/A"}`}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F9F8F6] border border-[#E4E0D8] p-4">
            <div>
              <p className="text-sm font-medium text-[#1C1B18]">Want to help {animal.name}?</p>
              <p className="text-xs text-[#5C5952]">
                Simulated donation prototype · or $5/month for steady care
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSupportAnimal(animal)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] transition-colors cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" />
              Support {animal.name}
            </button>
          </div>

          {submitted ? (
            <div className="rounded-lg bg-[#EBF1EF] p-4 flex items-start gap-3">
              <Check className="w-5 h-5 text-[#1F4A3E] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1F4A3E]">
                  Demo inquiry recorded for {animal.name}
                </p>
                <p className="mt-1 text-sm text-[#1C1B18]">
                  Thank you, {name}. This prototype preview logged your interest for{" "}
                  <span className="font-medium">{email}</span> — no real message was sent to a
                  shelter.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <p className="text-sm font-semibold text-[#1C1B18]">
                Simulated meet-and-greet inquiry (prototype only)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] placeholder:text-[#736E66] focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] placeholder:text-[#736E66] focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
                />
              </div>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note for this demo inquiry"
                className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] placeholder:text-[#736E66] focus:outline-none focus:ring-2 focus:ring-[#1F4A3E] resize-none"
              />
              {error && <p className="text-xs font-medium text-[#9A3412]">{error}</p>}
              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-[#5C5952] hover:text-[#1C1B18] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md border border-[#1F4A3E] text-[#1F4A3E] text-sm font-medium hover:bg-[#EBF1EF] transition-colors cursor-pointer"
                >
                  Save Demo Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
