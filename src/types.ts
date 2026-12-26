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
}

export interface CertificateRecord {
  id: string;
  donorName: string;
  targetLabel: string;
  targetSublabel: string;
  amount: number;
  isMonthly: boolean;
  issuedDate: string;
}

export type ActiveView = "home" | "shelters";
