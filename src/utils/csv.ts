import { AnimalSpecies, ShelterAnimal } from "../types";
import { UPLOADED_PET_PHOTOS } from "../data/seedData";

const SWATCH_MAP: Record<string, { primary: string; secondary: string }> = {
  golden: { primary: "#C89552", secondary: "#EBD6B2" },
  black: { primary: "#262523", secondary: "#52504C" },
  brown: { primary: "#7D5438", secondary: "#C8A98E" },
  yellow: { primary: "#D4A63F", secondary: "#F3E2B3" },
  cream: { primary: "#DEC9A9", secondary: "#F4EDE0" },
  white: { primary: "#E7E4DE", secondary: "#CBC6BC" },
  gray: { primary: "#767D84", secondary: "#CFD4D8" },
  grey: { primary: "#767D84", secondary: "#CFD4D8" },
};

function inferSwatches(coatColor: string): { primary: string; secondary: string } {
  const lower = coatColor.toLowerCase();
  for (const [key, value] of Object.entries(SWATCH_MAP)) {
    if (lower.includes(key)) return value;
  }
  return { primary: "#8A7D6B", secondary: "#DED6C8" };
}

/** Parses RFC-4180 CSV text supporting quoted commas and escaped double quotes. */
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let field = "";
  let inQuotes = false;

  const cleanText = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        currentRow.push(field.trim());
        field = "";
      } else if (char === "\r" && next === "\n") {
        currentRow.push(field.trim());
        if (currentRow.some((cell) => cell.length > 0)) rows.push(currentRow);
        currentRow = [];
        field = "";
        i++;
      } else if (char === "\n" || char === "\r") {
        currentRow.push(field.trim());
        if (currentRow.some((cell) => cell.length > 0)) rows.push(currentRow);
        currentRow = [];
        field = "";
      } else {
        field += char;
      }
    }
  }

  currentRow.push(field.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }
  return rows;
}

export interface CsvParseResult {
  animals: ShelterAnimal[];
  errors: string[];
  headers: string[];
}

export function parseFeaturesCsv(csvText: string): CsvParseResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      animals: [],
      errors: ["CSV file must include a header row and at least one animal row."],
      headers: rows[0] ?? [],
    };
  }

  const rawHeaders = rows[0];
  const headers = rawHeaders.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));

  const colIndex = (...aliases: string[]) => {
    for (const alias of aliases) {
      const idx = headers.indexOf(alias);
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const idxId = colIndex("id", "animal_id", "pet_id");
  const idxFilename = colIndex("filename", "photo_filename", "image", "photo_url");
  const idxName = colIndex("name", "pet_name");
  const idxType = colIndex("type", "species", "animal_type");
  const idxColor = colIndex("coat_color", "color", "color1", "primary_color");
  const idxPattern = colIndex("coat_pattern", "pattern", "markings");
  const idxAgeMonths = colIndex("age_months", "age");
  const idxAgeYears = colIndex("age_years");
  const idxState = colIndex("state", "location", "shelter_location");
  const idxShelterLabel = colIndex("shelter_label", "shelter");
  const idxSpeed = colIndex("adoption_speed", "adoptionspeed");

  const errors: string[] = [];
  if (idxName === -1) {
    errors.push('Missing required column "name" (or "pet_name").');
    return { animals: [], errors, headers: rawHeaders };
  }

  const animals: ShelterAnimal[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const name = row[idxName]?.trim();
    if (!name) {
      errors.push(`Row ${r + 1}: Skipped because name is empty.`);
      continue;
    }

    const rawType = (idxType !== -1 ? row[idxType] : "cat")?.trim().toLowerCase() ?? "cat";
    const type: AnimalSpecies =
      rawType === "1" || rawType.includes("dog") || rawType.includes("canine") ? "dog" : "cat";

    const id = (idxId !== -1 && row[idxId]?.trim()) || `CSV-${String(r).padStart(2, "0")}`;
    const filenameRaw = (idxFilename !== -1 && row[idxFilename]?.trim()) || `pet${String(r).padStart(2, "0")}.jpg`;
    const coatColor = (idxColor !== -1 && row[idxColor]?.trim()) || "Brown";
    const coatPattern = (idxPattern !== -1 && row[idxPattern]?.trim()) || "Mixed";

    let ageMonths = 12;
    if (idxAgeMonths !== -1 && row[idxAgeMonths]) {
      const parsed = parseFloat(row[idxAgeMonths]);
      if (Number.isFinite(parsed) && parsed > 0) ageMonths = Math.round(parsed);
    } else if (idxAgeYears !== -1 && row[idxAgeYears]) {
      const parsed = parseFloat(row[idxAgeYears]);
      if (Number.isFinite(parsed) && parsed > 0) ageMonths = Math.round(parsed * 12);
    }

    const state = (idxState !== -1 && row[idxState]?.trim()) || "Malaysia";
    const shelterLabel =
      (idxShelterLabel !== -1 && row[idxShelterLabel]?.trim()) || `Sample shelter - ${state}`;

    const speedNum = idxSpeed !== -1 ? parseInt(row[idxSpeed], 10) : 4;
    const adoptionSpeed = Number.isFinite(speedNum) ? speedNum : 4;
    const waitingLabel =
      adoptionSpeed === 4
        ? "Waiting over 100 days in dataset"
        : `Uploaded from CSV · AdoptionSpeed ${adoptionSpeed}`;

    const cleanFilename = filenameRaw.toLowerCase();
    const mappedLocal = UPLOADED_PET_PHOTOS[cleanFilename];
    const photoUrl = mappedLocal
      ? mappedLocal
      : filenameRaw.startsWith("/") || filenameRaw.startsWith("https://")
        ? filenameRaw
        : `/images/${filenameRaw}`;
    const fallbackPhotoUrl = mappedLocal || filenameRaw.includes("/")
      ? undefined
      : `/src/assets/images/${filenameRaw}`;

    const swatches = inferSwatches(coatColor);

    animals.push({
      id,
      filename: filenameRaw,
      name,
      type,
      coatColor,
      coatPattern,
      ageMonths,
      state,
      shelterLabel,
      waitingLabel,
      adoptionSpeed,
      photoUrl,
      fallbackPhotoUrl,
      accentSwatch: swatches.primary,
      secondarySwatch: swatches.secondary,
      datasetNote:
        "Imported from shelter features.csv. No medical conditions or rescue stories are invented.",
      isFromCsv: true,
    });
  }

  return { animals, errors, headers: rawHeaders };
}
