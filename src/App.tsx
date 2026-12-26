import { useEffect, useMemo, useState } from "react";
import {
  ActiveView,
  Campaign,
  CertificateRecord,
  DonationTarget,
  ShelterAnimal,
} from "./types";
import { SEED_ANIMALS, SEED_CAMPAIGNS } from "./data/seedData";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { PetMatcher } from "./components/PetMatcher";
import { ExploreAnimals } from "./components/ExploreAnimals";
import { CampaignsSection } from "./components/CampaignsSection";
import { HowFundsReachShelters } from "./components/HowFundsReachShelters";
import { HowItWorksSection } from "./components/HowItWorksSection";
import { ShelterPortal } from "./components/ShelterPortal";
import { AnimalModal } from "./components/AnimalModal";
import { DonationModal } from "./components/DonationModal";
import { Footer } from "./components/Footer";

const STORAGE_ANIMALS_KEY = "petrescue_malaysia_animals_v3";
const STORAGE_CUSTOM_FLAG_KEY = "petrescue_malaysia_custom_v3";
const STORAGE_CAMPAIGNS_KEY = "petrescue_malaysia_campaigns_v2";
const STORAGE_PET_SUPPORT_KEY = "petrescue_malaysia_pet_support_v2";

function loadStoredAnimals(): { animals: ShelterAnimal[]; isCustom: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_ANIMALS_KEY);
    const flag = localStorage.getItem(STORAGE_CUSTOM_FLAG_KEY) === "true";
    if (!raw) return { animals: SEED_ANIMALS, isCustom: false };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return { animals: parsed as ShelterAnimal[], isCustom: flag };
    }
  } catch {
    // ignore storage read error
  }
  return { animals: SEED_ANIMALS, isCustom: false };
}

function loadStoredCampaigns(): Campaign[] {
  try {
    const raw = localStorage.getItem(STORAGE_CAMPAIGNS_KEY);
    if (!raw) return SEED_CAMPAIGNS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Campaign[];
    }
  } catch {
    // ignore storage read error
  }
  return SEED_CAMPAIGNS;
}

function loadPetSupportTotal(): number {
  try {
    const val = Number(localStorage.getItem(STORAGE_PET_SUPPORT_KEY) ?? "0");
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

interface ModalState {
  animal: ShelterAnimal;
  matchReason?: string;
  matchScore?: number;
}

export default function App() {
  const initialAnimalsState = useMemo(() => loadStoredAnimals(), []);
  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [animals, setAnimals] = useState<ShelterAnimal[]>(initialAnimalsState.animals);
  const [isCustomRoster, setIsCustomRoster] = useState<boolean>(initialAnimalsState.isCustom);
  const [campaigns, setCampaigns] = useState<Campaign[]>(loadStoredCampaigns);
  const [petSupportTotal, setPetSupportTotal] = useState<number>(loadPetSupportTotal);
  const [modalState, setModalState] = useState<ModalState | null>(null);
  const [donationTarget, setDonationTarget] = useState<DonationTarget | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANIMALS_KEY, JSON.stringify(animals));
      localStorage.setItem(STORAGE_CUSTOM_FLAG_KEY, String(isCustomRoster));
    } catch {
      // ignore storage quota errors
    }
  }, [animals, isCustomRoster]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CAMPAIGNS_KEY, JSON.stringify(campaigns));
      localStorage.setItem(STORAGE_PET_SUPPORT_KEY, String(petSupportTotal));
    } catch {
      // ignore storage quota errors
    }
  }, [campaigns, petSupportTotal]);

  const stateCount = useMemo(() => {
    return new Set(animals.map((a) => a.state)).size;
  }, [animals]);

  const simulatedTotal = useMemo(() => {
    return campaigns.reduce((sum, c) => sum + c.raisedAmount, 0) + petSupportTotal;
  }, [campaigns, petSupportTotal]);

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    setActiveView(view);
    if (view === "shelters") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (sectionId) {
      setTimeout(() => {
        if (sectionId === "home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 40);
    }
  };

  const openSupportAnimal = (animal: ShelterAnimal) => {
    setModalState(null);
    setDonationTarget({
      kind: "pet",
      id: animal.id,
      label: animal.name,
      sublabel: `${animal.shelterLabel} · ${animal.waitingLabel}`,
    });
  };

  const openSupportCampaign = (campaign: Campaign) => {
    setDonationTarget({
      kind: "campaign",
      id: campaign.id,
      label: campaign.title,
      sublabel: `${campaign.category} · Demo data`,
    });
  };

  const handleCompleteDonation = (record: CertificateRecord, target: DonationTarget) => {
    if (target.kind === "campaign") {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === target.id
            ? {
                ...c,
                raisedAmount: c.raisedAmount + record.amount,
                supportersCount: c.supportersCount + 1,
              }
            : c
        )
      );
    } else {
      setPetSupportTotal((prev) => prev + record.amount);
    }
  };

  const handleApplyRoster = (uploaded: ShelterAnimal[], mode: "replace" | "append") => {
    if (mode === "replace") {
      setAnimals(uploaded);
    } else {
      setAnimals((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const normalized = uploaded.map((item, idx) =>
          existingIds.has(item.id)
            ? { ...item, id: `${item.id}-${Date.now().toString().slice(-3)}${idx}` }
            : item
        );
        return [...normalized, ...prev];
      });
    }
    setIsCustomRoster(true);
  };

  const handleResetSample = () => {
    setAnimals(SEED_ANIMALS);
    setIsCustomRoster(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1C1B18]">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === "shelters" ? (
          <ShelterPortal
            currentAnimals={animals}
            isCustomRoster={isCustomRoster}
            onApplyRoster={handleApplyRoster}
            onResetSample={handleResetSample}
            onBackHome={() => handleNavigate("home", "explore-animals")}
          />
        ) : (
          <>
            <HeroSection
              animals={animals}
              stateCount={stateCount}
              simulatedTotal={simulatedTotal}
              onFindMatch={() => handleNavigate("home", "find-match")}
              onExplore={() => handleNavigate("home", "explore-animals")}
              onSelectAnimal={(animal) => setModalState({ animal })}
            />
            <PetMatcher
              animals={animals}
              onSelectAnimal={(animal, matchReason, matchScore) =>
                setModalState({ animal, matchReason, matchScore })
              }
              onSupportAnimal={openSupportAnimal}
            />
            <ExploreAnimals
              animals={animals}
              isCustomRoster={isCustomRoster}
              onSelectAnimal={(animal) => setModalState({ animal })}
              onSupportAnimal={openSupportAnimal}
              onOpenShelterPortal={() => handleNavigate("shelters")}
            />
            <CampaignsSection
              campaigns={campaigns}
              animals={animals}
              onOpenCampaignDonate={openSupportCampaign}
            />
            <HowFundsReachShelters />
            <HowItWorksSection
              onFindMatch={() => handleNavigate("home", "find-match")}
              onOpenShelterPortal={() => handleNavigate("shelters")}
            />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <AnimalModal
        animal={modalState?.animal ?? null}
        matchReason={modalState?.matchReason}
        matchScore={modalState?.matchScore}
        onClose={() => setModalState(null)}
        onSupportAnimal={openSupportAnimal}
      />

      <DonationModal
        target={donationTarget}
        onClose={() => setDonationTarget(null)}
        onCompleteDonation={handleCompleteDonation}
      />
    </div>
  );
}
