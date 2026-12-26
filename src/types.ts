export type AnimalSpecies = "dog" | "cat";

export type CoatColorOption =
  | "Golden"
  | "Black"
  | "Brown"
  | "Yellow"
  | "Cream"
  | "White"
  | "Gray";

export type CoatPatternOption =
  | "Solid"
  | "Tabby"
  | "Bicolor"
  | "Spotted"
  | "Mixed";

export interface ShelterAnimal {
  id: string;
  filename: string;
  name: string;
  type: AnimalSpecies;
  coatColor: string;
  coatPattern: string;
  ageMonths: number;
  state: string;
  shelterLabel: string;
  waitingLabel: string;
  adoptionSpeed?: number;
  photoUrl: string;
  fallbackPhotoUrl?: string;
  objectPosition?: string;
  accentSwatch: string;
  secondarySwatch?: string;
  datasetNote: string;
  isFromCsv?: boolean;
}

export interface Campaign {
  id: string;
  title: string;
  category: string;
  description: string;
  goalAmount: number;
  raisedAmount: number;
  supportersCount: number;
  allocationSummary: string;
  shelterScope: string;
}

export interface PetMatchItem {
  animalId: string;
  matchScore: number;
  typePoints?: number;
  colorPoints?: number;
  patternPoints?: number;
  sharedTraits: string[];
  explanation: string;
}

export interface MatchAnalysis {
  source: "gemini" | "local";
  modelLabel?: string;
  detectedType: "dog" | "cat" | "other";
  coatColor: string;
  coatPattern: string;
  breedTraits: string[];
  estimatedAge: string;
  distinguishingFeatures: string;
  summary: string;
  matches: PetMatchItem[];
}

export interface DonationTarget {
  kind: "pet" | "campaign";
  id: string;
  label: string;
  sublabel: string;
  photoUrl?: string;
  objectPosition?: string;
}

export interface CertificateRecord {
  id: string;
  donorName: string;
  targetLabel: string;
  targetSublabel: string;
  amount: number;
  isMonthly: boolean;
  issuedDate: string;
  supporterPetPhotoUrl?: string | null;
  shelterPetPhotoUrl?: string;
  shelterPetObjectPosition?: string;
  isPetTarget: boolean;
}

export type EngagementEventType =
  | "match_completed"
  | "animal_profile_viewed"
  | "support_clicked"
  | "donation_amount_selected"
  | "donation_completed"
  | "certificate_generated"
  | "certificate_shared";

export interface EngagementActivityItem {
  id: string;
  type: EngagementEventType;
  label: string;
  detail?: string;
  timestamp: string;
}

export interface EngagementCounters {
  match_completed: number;
  animal_profile_viewed: number;
  support_clicked: number;
  donation_amount_selected: number;
  donation_completed: number;
  certificate_generated: number;
  certificate_shared: number;
  oneTimeCount: number;
  oneTimeAmount: number;
  monthlyCount: number;
  monthlyAmount: number;
  animalViews: Record<string, number>;
  animalSupportCount: Record<string, number>;
  animalSupportAmount: Record<string, number>;
  campaignClicks: Record<string, number>;
  campaignDonations: Record<string, number>;
  amountSelections: Record<string, number>;
}

export interface EngagementState extends EngagementCounters {
  recentEvents: EngagementActivityItem[];
}

export type ActiveView = "home" | "shelters";
