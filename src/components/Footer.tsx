import { ActiveView } from "../types";

interface FooterProps {
  onNavigate: (view: ActiveView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E4E0D8] bg-[#F9F8F6] py-12">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <span className="font-serif text-lg font-semibold text-[#1C1B18]">PetRescue AI</span>
          <p className="mt-1 text-sm text-[#5C5952]">
            PetFinder.my AI Fur Good hackathon prototype.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#5C5952]"
        >
          <button
            type="button"
            onClick={() => onNavigate("home", "find-match")}
            className="hover:text-[#1C1B18] cursor-pointer"
          >
            Find a Match
          </button>
          <button
            type="button"
            onClick={() => onNavigate("home", "explore-animals")}
            className="hover:text-[#1C1B18] cursor-pointer"
          >
            Explore Animals
          </button>
          <button
            type="button"
            onClick={() => onNavigate("home", "campaigns")}
            className="hover:text-[#1C1B18] cursor-pointer"
          >
            Campaigns
          </button>
          <button
            type="button"
            onClick={() => onNavigate("home", "how-it-works")}
            className="hover:text-[#1C1B18] cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onNavigate("shelters")}
            className="hover:text-[#1C1B18] cursor-pointer"
          >
            For Shelters
          </button>
        </nav>

        <p className="text-xs text-[#736E66] max-w-xs md:text-right">
          Prototype preview · Sample animals, shelters and figures are labelled · Donations are
          simulated.
        </p>
      </div>
    </footer>
  );
}
