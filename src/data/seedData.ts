import { Campaign, ShelterAnimal } from "../types";

export const UPLOADED_PET_PHOTOS: Record<string, string> = {
  "pet01.jpg": "/assets/aistudio/pet01_9e8066e2.jpg",
  "pet02.jpg": "/assets/aistudio/pet02_72930c96.jpg",
  "pet03.jpg": "/assets/aistudio/pet03_ec43a286.jpg",
  "pet04.jpg": "/assets/aistudio/pet04_3732de88.jpg",
  "pet05.jpg": "/assets/aistudio/pet05_65df3cb7.jpg",
  "pet06.jpg": "/assets/aistudio/pet06_ee278de0.jpg",
  "pet07.jpg": "/assets/aistudio/pet07_f8a4e021.jpg",
  "pet08.jpg": "/assets/aistudio/pet08_dbf68569.jpg",
  "pet09.jpg": "/assets/aistudio/pet09_974bb8eb.jpg",
  "pet10.jpg": "/assets/aistudio/pet10_bd6a4fce.jpg",
  "pet11.jpg": "/assets/aistudio/pet11_790c5d08.jpg",
  "pet12.jpg": "/assets/aistudio/pet12_a53ff7a9.jpg",
  "pet13.jpg": "/assets/aistudio/pet13_5f5d9bcf.jpg",
  "pet14.jpg": "/assets/aistudio/pet14_6f480b26.jpg",
  "pet15.jpg": "/assets/aistudio/pet15_79760701.jpg",
  "pet16.jpg": "/assets/aistudio/pet16_e7315dbe.jpg",
  "pet17.jpg": "/assets/aistudio/pet17_8e1d35cb.jpg",
  "pet18.jpg": "/assets/aistudio/pet18_2ee54b8a.jpg",
  "pet19.jpg": "/assets/aistudio/pet19_9e76e268.jpg",
  "pet20.jpg": "/assets/aistudio/pet20_2d309402.jpg",
};

const COLOR_SWATCHES: Record<string, { primary: string; secondary: string }> = {
  golden: { primary: "#C89552", secondary: "#EBD6B2" },
  black: { primary: "#262523", secondary: "#52504C" },
  brown: { primary: "#7D5438", secondary: "#C8A98E" },
  yellow: { primary: "#D4A63F", secondary: "#F3E2B3" },
  cream: { primary: "#DEC9A9", secondary: "#F4EDE0" },
  white: { primary: "#E7E4DE", secondary: "#CBC6BC" },
  gray: { primary: "#767D84", secondary: "#CFD4D8" },
};

function makePet(
  index: number,
  filename: string,
  name: string,
  type: "cat" | "dog",
  coatColor: string,
  coatPattern: string,
  ageMonths: number,
  state: string,
  objectPosition = "center"
): ShelterAnimal {
  const swatches = COLOR_SWATCHES[coatColor.toLowerCase()] ?? COLOR_SWATCHES.brown;
  const resolvedPhoto = UPLOADED_PET_PHOTOS[filename] ?? `/images/${filename}`;
  return {
    id: `PF-${String(index).padStart(2, "0")}`,
    filename,
    name,
    type,
    coatColor,
    coatPattern,
    ageMonths,
    state,
    shelterLabel: `Sample shelter - ${state}`,
    waitingLabel: "Waiting over 100 days in dataset",
    adoptionSpeed: 4,
    photoUrl: resolvedPhoto,
    objectPosition,
    accentSwatch: swatches.primary,
    secondarySwatch: swatches.secondary,
    datasetNote:
      "Profile listed from the PetFinder.my starter dataset (AdoptionSpeed 4: not adopted after 100 days). No medical history or rescue story is inferred by this prototype.",
  };
}

export const SEED_ANIMALS: ShelterAnimal[] = [
  makePet(1, "pet01.jpg", "Meme", "cat", "Golden", "Tabby", 6, "Selangor", "center"),
  makePet(2, "pet02.jpg", "Baby", "cat", "Golden", "Solid", 3, "Selangor", "center"),
  makePet(3, "pet03.jpg", "Kitty", "cat", "Black", "Bicolor", 12, "Selangor", "center"),
  makePet(4, "pet04.jpg", "Xiao Huang", "cat", "Brown", "Tabby", 24, "Selangor", "center 28%"),
  makePet(5, "pet05.jpg", "Little Yellow Cat", "cat", "Yellow", "Bicolor", 3, "Kuala Lumpur", "center 25%"),
  makePet(6, "pet06.jpg", "Baby", "cat", "Cream", "Solid", 2, "Pulau Pinang", "center 30%"),
  makePet(7, "pet07.jpg", "Cobey", "cat", "Golden", "Tabby", 12, "Kuala Lumpur", "center 55%"),
  makePet(8, "pet08.jpg", "ABOTT", "cat", "White", "Bicolor", 18, "Kuala Lumpur", "center 40%"),
  makePet(9, "pet09.jpg", "Piddi", "cat", "Gray", "Mixed", 2, "Selangor", "center 25%"),
  makePet(10, "pet10.jpg", "Cedric Jones", "cat", "Black", "Bicolor", 6, "Kuala Lumpur", "center 45%"),
  makePet(11, "pet11.jpg", "Oreo", "dog", "Golden", "Solid", 36, "Selangor", "center"),
  makePet(12, "pet12.jpg", "Kimberly", "dog", "Golden", "Solid", 3, "Pulau Pinang", "center 38%"),
  makePet(13, "pet13.jpg", "Max", "dog", "Black", "Mixed", 78, "Selangor", "center 35%"),
  makePet(14, "pet14.jpg", "Blackie", "dog", "Brown", "Mixed", 8, "Perak", "center 28%"),
  makePet(15, "pet15.jpg", "Jasz Michael", "dog", "Gray", "Mixed", 60, "Kuala Lumpur", "center 78%"),
  makePet(16, "pet16.jpg", "CUTIE", "dog", "White", "Solid", 4, "Selangor", "center"),
  makePet(17, "pet17.jpg", "Poppy", "dog", "Yellow", "Solid", 8, "Kuala Lumpur", "center 30%"),
  makePet(18, "pet18.jpg", "K-24 Captain Kips", "dog", "Golden", "Solid", 12, "Kuala Lumpur", "center 30%"),
  makePet(19, "pet19.jpg", "Johnny", "dog", "Cream", "Solid", 11, "Selangor", "center 30%"),
  makePet(20, "pet20.jpg", "Xiao Gou", "dog", "Brown", "Bicolor", 12, "Johor", "center 32%"),
];

export const SEED_CAMPAIGNS: Campaign[] = [
  {
    id: "camp-food",
    title: "Food & Nutrition Fund",
    category: "Daily Care",
    description:
      "Illustrative campaign showing how pooled micro-donations could support routine kibble and wet food orders for participating Malaysian shelters.",
    goalAmount: 1000,
    raisedAmount: 420,
    supportersCount: 48,
    allocationSummary: "Demo target · example monthly supply cycle",
    shelterScope: "Selangor & Kuala Lumpur (sample)",
  },
  {
    id: "camp-shelter",
    title: "Shelter Support & Bedding",
    category: "Shelter Upkeep",
    description:
      "Example fund tracking how steady $5/month pledges could cover cleaning supplies, bedding replacement, and basic kennel upkeep.",
    goalAmount: 800,
    raisedAmount: 295,
    supportersCount: 34,
    allocationSummary: "Demo target · routine upkeep example",
    shelterScope: "Pulau Pinang, Perak & Johor (sample)",
  },
];

export function formatAgeMonths(months: number): string {
  if (!Number.isFinite(months) || months <= 0) return "Age unlisted";
  if (months < 12) return `${months} ${months === 1 ? "month" : "months"}`;
  const years = months / 12;
  if (Number.isInteger(years)) {
    return `${months} months (${years} ${years === 1 ? "yr" : "yrs"})`;
  }
  return `${months} months`;
}
