import { ArrowRight } from "lucide-react";
import { ShelterAnimal } from "../types";
import { CoatPortrait } from "./CoatPortrait";

interface HeroSectionProps {
  animals: ShelterAnimal[];
  stateCount: number;
  simulatedTotal: number;
  onFindMatch: () => void;
  onExplore: () => void;
  onSelectAnimal: (animal: ShelterAnimal) => void;
}

export function HeroSection({
  animals,
  stateCount,
  simulatedTotal,
  onFindMatch,
  onExplore,
  onSelectAnimal,
}: HeroSectionProps) {
  // Feature 6 crisp real uploaded photos from the PetFinder.my starter dataset
  const collageIds = ["PF-01", "PF-05", "PF-06", "PF-10", "PF-17", "PF-19"];
  const collageAnimals = collageIds
    .map((id) => animals.find((a) => a.id === id))
    .filter((a): a is ShelterAnimal => Boolean(a));
  const displayCollage =
    collageAnimals.length >= 6 ? collageAnimals : animals.slice(0, 6);

  return (
    <section id="home" className="pt-10 pb-14 lg:pt-14 lg:pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left narrative column */}
          <div className="lg:col-span-5 flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-[#1F4A3E] mb-4">
              Every Pet Deserves a Second Chance · PetFinder.my AI Fur Good
            </p>
            <h1 className="font-serif text-[clamp(2.3rem,4.2vw,3.6rem)] leading-[1.08] tracking-tight font-medium text-[#1C1B18] text-balance mb-6">
              Help long-waiting shelter pets be seen again
            </h1>
            <p className="text-base lg:text-[17px] leading-relaxed text-[#5C5952] max-w-prose mb-8">
              Upload a photo of a dog or cat to compare visible coat color, pattern, and species
              against 20 starter profiles from the PetFinder.my dataset (AdoptionSpeed 4: waiting
              over 100 days).
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onFindMatch}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#1F4A3E] text-white text-sm font-medium hover:bg-[#16362D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F8F6]"
              >
                Find My Pet Match
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center justify-center px-3 py-3 text-sm font-medium text-[#1C1B18] underline underline-offset-4 decoration-[#1C1B18]/30 hover:decoration-[#1F4A3E] hover:text-[#1F4A3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore 20 profiles
              </button>
            </div>
          </div>

          {/* Right collage anchor using real uploaded dataset photos */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="grid grid-cols-3 grid-rows-2 gap-3 flex-1 min-h-[340px] lg:min-h-[420px]">
              {displayCollage.map((pet) => (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => onSelectAnimal(pet)}
                  className="group relative rounded-xl overflow-hidden bg-[#EFECE6] border border-[#E4E0D8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E]"
                  aria-label={`View profile for ${pet.name}`}
                >
                  <CoatPortrait
                    animal={pet}
                    compact
                    className="transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2.5 pt-8 text-left">
                    <p className="text-xs sm:text-sm font-medium text-white truncate">
                      {pet.name}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-white/80 truncate">
                      {pet.state}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-[#736E66] text-right">
              Real photos from the PetFinder.my starter dataset (AdoptionSpeed 4) · Demo preview
            </p>
          </div>
        </div>

        {/* Full-width 4-column metrics row explicitly labelled Demo data */}
        <div className="mt-12 lg:mt-14 pt-8 border-t border-[#E4E0D8] grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-serif text-3xl font-medium text-[#1C1B18] tabular-nums">
              {animals.length}
            </div>
            <p className="mt-1 text-sm text-[#5C5952]">Starter pet profiles · Demo data</p>
          </div>
          <div>
            <div className="font-serif text-3xl font-medium text-[#1C1B18] tabular-nums">
              {stateCount}
            </div>
            <p className="mt-1 text-sm text-[#5C5952]">Malaysian states · Demo data</p>
          </div>
          <div>
            <div className="font-serif text-3xl font-medium text-[#1C1B18] tabular-nums">
              100+ days
            </div>
            <p className="mt-1 text-sm text-[#5C5952]">AdoptionSpeed 4 in dataset</p>
          </div>
          <div>
            <div className="font-serif text-3xl font-medium text-[#1C1B18] tabular-nums">
              ${simulatedTotal.toLocaleString()}
            </div>
            <p className="mt-1 text-sm text-[#5C5952]">Simulated demo total · Demo data</p>
          </div>
        </div>
      </div>
    </section>
  );
}
