import {
  AnimalSpecies,
  CoatColorOption,
  CoatPatternOption,
  MatchAnalysis,
  ShelterAnimal,
} from "../types";

export const COAT_COLOR_OPTIONS: CoatColorOption[] = [
  "Golden",
  "Black",
  "Brown",
  "Yellow",
  "Cream",
  "White",
  "Gray",
];

export const COAT_PATTERN_OPTIONS: CoatPatternOption[] = [
  "Solid",
  "Tabby",
  "Bicolor",
  "Spotted",
  "Mixed",
];

const SIMILAR_COLOR_GROUPS: string[][] = [
  ["golden", "yellow", "cream"],
  ["black", "gray"],
  ["brown", "golden"],
  ["white", "cream"],
];

function computeColorPoints(selected: string, actual: string): { pts: number; note: string } {
  const s = selected.trim().toLowerCase();
  const a = actual.trim().toLowerCase();
  if (!s || !a) return { pts: 0, note: "Coat color not specified." };
  if (a === s || a.includes(s) || s.includes(a)) {
    return { pts: 35, note: `Exact coat color match (${actual}).` };
  }
  const sharesFamily = SIMILAR_COLOR_GROUPS.some(
    (group) => group.includes(s) && group.includes(a)
  );
  if (sharesFamily) {
    return { pts: 18, note: `Closely related warm/neutral coat family (${selected} / ${actual}).` };
  }
  return { pts: 0, note: `Different coat color (${actual}).` };
}

function computePatternPoints(selected: string, actual: string): { pts: number; note: string } {
  const s = selected.trim().toLowerCase();
  const a = actual.trim().toLowerCase();
  if (!s || !a) return { pts: 0, note: "Pattern not specified." };
  if (a === s || a.includes(s) || s.includes(a)) {
    return { pts: 25, note: `Exact pattern match (${actual}).` };
  }
  if (s === "mixed" || a === "mixed") {
    return { pts: 12, note: `Mixed markings overlap (${actual}).` };
  }
  return { pts: 0, note: `Different coat pattern (${actual}).` };
}

/**
 * Deterministic local fallback scoring:
 * Type: 40 pts | Coat Color: 35 pts | Pattern: 25 pts (Max 100 pts)
 */
export function runLocalTraitMatch(
  animals: ShelterAnimal[],
  type: AnimalSpecies,
  coatColor: CoatColorOption,
  coatPattern: CoatPatternOption
): MatchAnalysis {
  const scored = animals.map((animal) => {
    const typePoints = animal.type === type ? 40 : 0;
    const colorEval = computeColorPoints(coatColor, animal.coatColor);
    const patternEval = computePatternPoints(coatPattern, animal.coatPattern);
    const total = typePoints + colorEval.pts + patternEval.pts;

    const sharedTraits: string[] = [];
    if (typePoints > 0) sharedTraits.push(`Same species (${animal.type === "cat" ? "Cat" : "Dog"})`);
    if (colorEval.pts === 35) sharedTraits.push(`${animal.coatColor} coat`);
    else if (colorEval.pts > 0) sharedTraits.push(`Similar tone (${animal.coatColor})`);
    if (patternEval.pts === 25) sharedTraits.push(`${animal.coatPattern} pattern`);
    else if (patternEval.pts > 0) sharedTraits.push(`${animal.coatPattern} markings`);

    const reasonParts: string[] = [];
    if (typePoints === 40) {
      reasonParts.push(`Matches species (${animal.type === "cat" ? "Cat" : "Dog"}: +40 pts)`);
    } else {
      reasonParts.push(`Different species (+0 pts)`);
    }
    reasonParts.push(`${colorEval.note} (+${colorEval.pts} pts)`);
    reasonParts.push(`${patternEval.note} (+${patternEval.pts} pts)`);

    return {
      animal,
      matchScore: total,
      typePoints,
      colorPoints: colorEval.pts,
      patternPoints: patternEval.pts,
      sharedTraits,
      explanation: reasonParts.join(" "),
    };
  });

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return b.animal.ageMonths - a.animal.ageMonths;
  });

  const top3 = scored.slice(0, 3).map((entry) => ({
    animalId: entry.animal.id,
    matchScore: entry.matchScore,
    typePoints: entry.typePoints,
    colorPoints: entry.colorPoints,
    patternPoints: entry.patternPoints,
    sharedTraits: entry.sharedTraits,
    explanation: entry.explanation,
  }));

  return {
    source: "local",
    modelLabel: "Local trait matcher (Type 40 · Color 35 · Pattern 25)",
    detectedType: type,
    coatColor,
    coatPattern,
    breedTraits: [],
    estimatedAge: "Not assessed (local button mode)",
    distinguishingFeatures: `${coatColor} ${coatPattern.toLowerCase()} ${type}`,
    summary: `Showing top 3 profiles from the current roster scored locally on species (${type === "cat" ? "Cat" : "Dog"}, 40 pts), coat color (${coatColor}, 35 pts), and pattern (${coatPattern}, 25 pts).`,
    matches: top3,
  };
}
