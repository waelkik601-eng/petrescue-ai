import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ActiveView } from "../types";

interface NavbarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
}

const NAV_LINKS: Array<{ label: string; sectionId: string }> = [
  { label: "Home", sectionId: "home" },
  { label: "Find a Match", sectionId: "find-match" },
  { label: "Explore Animals", sectionId: "explore-animals" },
  { label: "Campaigns", sectionId: "campaigns" },
  { label: "How It Works", sectionId: "how-it-works" },
];

export function Navbar({ activeView, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigate("home", sectionId);
  };

  const handleSheltersClick = () => {
    setMobileOpen(false);
    onNavigate(activeView === "shelters" ? "home" : "shelters");
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Honest prototype disclosure banner */}
      <div className="bg-[#1F4A3E] text-white/95 text-[11px] sm:text-xs py-1.5 px-4 text-center leading-tight">
        Prototype preview · sample animals, shelters and figures are labelled · donations are simulated
      </div>

      <header className="bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E4E0D8]">
        <div className="max-w-7xl mx-auto px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick("home")}
            className="font-serif text-xl font-semibold tracking-tight text-[#1C1B18] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E] rounded-sm"
          >
            PetRescue AI
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C5952]"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.sectionId}
                type="button"
                onClick={() => handleLinkClick(link.sectionId)}
                className="whitespace-nowrap shrink-0 hover:text-[#1C1B18] hover:underline underline-offset-4 decoration-[#1F4A3E]/50 transition-colors cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E] rounded-sm"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSheltersClick}
              className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F8F6] ${
                activeView === "shelters"
                  ? "bg-[#1C1B18] text-white hover:bg-[#32302B]"
                  : "bg-[#1F4A3E] text-white hover:bg-[#16362D]"
              }`}
            >
              {activeView === "shelters" ? "Back to Home" : "For Shelters"}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#1C1B18] hover:bg-[#F2EFE9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#E4E0D8] bg-[#F9F8F6] px-6 py-4 space-y-1"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.sectionId}
                type="button"
                onClick={() => handleLinkClick(link.sectionId)}
                className="block w-full text-left py-2.5 text-sm font-medium text-[#1C1B18] hover:text-[#1F4A3E] cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-[#E4E0D8]">
              <button
                type="button"
                onClick={handleSheltersClick}
                className="w-full py-2.5 px-4 text-sm font-medium rounded-md bg-[#1F4A3E] text-white hover:bg-[#16362D] transition-colors cursor-pointer"
              >
                {activeView === "shelters" ? "Back to Home" : "For Shelters"}
              </button>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
