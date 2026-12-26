import { useMemo, useState } from "react";
import { Heart, MapPin, Search } from "lucide-react";
import { ShelterAnimal } from "../types";
import { formatAgeMonths } from "../data/seedData";
import { CoatPortrait } from "./CoatPortrait";

interface ExploreAnimalsProps {
  animals: ShelterAnimal[];
  isCustomRoster: boolean;
  onSelectAnimal: (animal: ShelterAnimal) => void;
  onSupportAnimal: (animal: ShelterAnimal) => void;
  onOpenShelterPortal: () => void;
}

type SpeciesFilter = "all" | "cat" | "dog";
type SortMode = "default" | "youngest" | "oldest" | "name";

const INITIAL_VISIBLE_COUNT = 12;

export function ExploreAnimals({
  animals,
  isCustomRoster,
  onSelectAnimal,
  onSupportAnimal,
  onOpenShelterPortal,
}: ExploreAnimalsProps) {
  const [speciesFilter, setSpeciesFilter] = useState<SpeciesFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("default");
  const [showAll, setShowAll] = useState(false);

  const dogCount = useMemo(() => animals.filter((a) => a.type === "dog").length, [animals]);
  const catCount = useMemo(() => animals.filter((a) => a.type === "cat").length, [animals]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = animals.filter((animal) => {
      if (speciesFilter !== "all" && animal.type !== speciesFilter) return false;
      if (!q) return true;
      return (
        animal.name.toLowerCase().includes(q) ||
        animal.coatColor.toLowerCase().includes(q) ||
        animal.coatPattern.toLowerCase().includes(q) ||
        animal.state.toLowerCase().includes(q) ||
        animal.filename.toLowerCase().includes(q)
      );
    });

    if (sortBy === "youngest") return [...list].sort((a, b) => a.ageMonths - b.ageMonths);
    if (sortBy === "oldest") return [...list].sort((a, b) => b.ageMonths - a.ageMonths);
    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [animals, speciesFilter, searchQuery, sortBy]);

  const visibleAnimals = showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE_COUNT);
  const remainingCount = Math.max(0, filtered.length - visibleAnimals.length);

  return (
    <section id="explore-animals" className="py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1F4A3E] mb-2">
              Explore Animals · Demo data
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#1C1B18] text-balance">
              Starter profiles from Malaysian shelters
            </h2>
            <p className="mt-2 text-base text-[#5C5952]">
              {isCustomRoster
                ? `Showing your uploaded features.csv roster (${animals.length} profiles).`
                : `20 sample profiles from the PetFinder.my starter dataset (AdoptionSpeed 4). No medical histories or rescue stories are invented.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenShelterPortal}
            className="text-sm font-medium text-[#1F4A3E] hover:text-[#16362D] underline underline-offset-4 decoration-[#1F4A3E]/40 whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            Shelter coordinator? Upload features.csv
          </button>
        </div>

        {/* Filter & search toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E4E0D8]">
          <div
            role="tablist"
            aria-label="Filter animals by species"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFECE6] self-start"
          >
            {(
              [
                { id: "all", label: `All (${animals.length})` },
                { id: "cat", label: `Cats (${catCount})` },
                { id: "dog", label: `Dogs (${dogCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={speciesFilter === tab.id}
                onClick={() => {
                  setSpeciesFilter(tab.id);
                  setShowAll(false);
                }}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  speciesFilter === tab.id
                    ? "bg-white text-[#1C1B18] shadow-sm"
                    : "text-[#5C5952] hover:text-[#1C1B18]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#736E66] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowAll(false);
                }}
                placeholder="Search name, color, or state"
                aria-label="Search shelter animals"
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm rounded-md bg-white border border-[#E4E0D8] text-[#1C1B18] placeholder:text-[#736E66] focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              aria-label="Sort shelter animals"
              className="px-3 py-2 text-sm rounded-md bg-white border border-[#E4E0D8] text-[#1C1B18] focus:outline-none focus:ring-2 focus:ring-[#1F4A3E] cursor-pointer"
            >
              <option value="default">Dataset order (pet01–pet20)</option>
              <option value="youngest">Youngest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Animal cards grid */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-12 text-center">
            <p className="font-serif text-xl text-[#1C1B18]">No profiles match your filters</p>
            <p className="mt-2 text-sm text-[#5C5952]">
              Try clearing your search term or switching back to all species.
            </p>
            <button
              type="button"
              onClick={() => {
                setSpeciesFilter("all");
                setSearchQuery("");
              }}
              className="mt-5 px-4 py-2 text-sm font-medium rounded-md border border-[#E4E0D8] text-[#1C1B18] hover:bg-[#F2EFE9] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleAnimals.map((animal) => (
                <article
                  key={animal.id}
                  className="group rounded-xl border border-[#E4E0D8] bg-white overflow-hidden flex flex-col hover:border-[#1F4A3E]/50 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectAnimal(animal)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE6] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F4A3E]"
                    aria-label={`Meet ${animal.name}`}
                  >
                    <CoatPortrait
                      animal={animal}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-[#736E66] tabular-nums">
                      {animal.type === "cat" ? "Cat" : "Dog"} · {animal.coatColor} ·{" "}
                      {formatAgeMonths(animal.ageMonths)}
                    </p>

                    <h3 className="mt-1 font-serif text-xl font-medium text-[#1C1B18]">
                      {animal.name}
                    </h3>

                    <p className="mt-2 text-xs font-medium text-[#1F4A3E]">
                      {animal.waitingLabel}
                    </p>

                    <p className="mt-1 text-xs text-[#5C5952] flex items-center gap-1 flex-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#736E66]" />
                      <span className="truncate">{animal.shelterLabel}</span>
                    </p>

                    {/* Meet [Name] and Support [Name] actions */}
                    <div className="mt-4 pt-4 border-t border-[#EFECE6] space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectAnimal(animal)}
                          className="py-2 px-2.5 text-xs font-medium rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] hover:border-[#1F4A3E] hover:text-[#1F4A3E] transition-colors truncate cursor-pointer"
                        >
                          Meet {animal.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSupportAnimal(animal)}
                          className="inline-flex items-center justify-center gap-1 py-2 px-2.5 text-xs font-medium rounded-md bg-[#1F4A3E] text-white hover:bg-[#16362D] transition-colors truncate cursor-pointer"
                        >
                          <Heart className="w-3 h-3 shrink-0" />
                          <span className="truncate">Support {animal.name}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-[#736E66] text-center">
                        or $5/month for steady care
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length > INITIAL_VISIBLE_COUNT && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="px-6 py-2.5 rounded-md border border-[#E4E0D8] bg-white text-sm font-medium text-[#1C1B18] hover:border-[#1F4A3E] hover:text-[#1F4A3E] transition-colors cursor-pointer"
                >
                  {showAll
                    ? "Show fewer profiles"
                    : `Show more (${remainingCount} remaining)`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
