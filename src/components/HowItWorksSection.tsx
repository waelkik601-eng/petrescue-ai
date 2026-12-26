import { ArrowRight } from "lucide-react";

interface HowItWorksSectionProps {
  onFindMatch: () => void;
  onOpenShelterPortal: () => void;
}

const STEPS = [
  {
    number: "01",
    title: "Upload a photo or pick coat traits",
    description:
      "Share a natural-light photo of a cat or dog for Gemini (gemini-3.5-flash-lite) matching, or tap the local trait buttons whenever you prefer offline scoring.",
  },
  {
    number: "02",
    title: "Score on transparent visual traits",
    description:
      "Profiles are compared on Species (40 pts), Coat Color (35 pts), and Coat Pattern (25 pts) — with zero fabricated medical histories or invented rescue stories.",
  },
  {
    number: "03",
    title: "Meet or support long-waiting pets",
    description:
      "Focus on pets from the PetFinder.my dataset listed as AdoptionSpeed 4 (waiting over 100 days), send a demo inquiry, or simulate steady care with a certificate.",
  },
];

export function HowItWorksSection({
  onFindMatch,
  onOpenShelterPortal,
}: HowItWorksSectionProps) {
  return (
    <section id="how-it-works" className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#1F4A3E] mb-2">How It Works</p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#1C1B18] text-balance">
              Simple tools designed for low-budget shelters
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5C5952]">
              Built for the PetFinder.my AI Fur Good hackathon, this prototype pairs affordable
              vision matching with a plain CSV workflow so small Malaysian shelters can highlight
              overlooked animals without extra staff hours.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onFindMatch}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] transition-colors cursor-pointer"
              >
                Try the Matcher
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenShelterPortal}
                className="text-sm font-medium text-[#1C1B18] underline underline-offset-4 decoration-[#1C1B18]/30 hover:text-[#1F4A3E] cursor-pointer"
              >
                Open For Shelters & Calculator
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="pt-6 border-t border-[#E4E0D8] grid grid-cols-12 gap-4 items-baseline"
              >
                <span className="col-span-2 sm:col-span-1 font-mono text-sm font-medium text-[#1F4A3E] tabular-nums">
                  {step.number}.
                </span>
                <div className="col-span-10 sm:col-span-11">
                  <h3 className="font-serif text-2xl font-medium text-[#1C1B18]">{step.title}</h3>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#5C5952] max-w-prose">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Honest prototype scope note instead of fabricated testimonials */}
        <div className="mt-16 pt-8 pb-8 border-y border-[#E4E0D8] max-w-4xl mx-auto text-center">
          <p className="font-serif text-xl lg:text-2xl leading-snug text-[#1C1B18] text-balance">
            Built with honest prototype boundaries: real starter profiles from PetFinder.my
            (AdoptionSpeed 4), clearly labelled sample shelters, and zero invented outcomes.
          </p>
          <p className="mt-3 text-xs text-[#736E66]">
            PetFinder.my AI Fur Good hackathon prototype · Demo data clearly marked throughout
          </p>
        </div>
      </div>
    </section>
  );
}
