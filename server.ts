import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60_000;
const requestLogByClient = new Map<string, number[]>();

const SAMPLE_CSV_CONTENT = [
  "id,filename,name,type,coat_color,coat_pattern,age_months,state,adoption_speed,shelter_label",
  'PF-01,pet01.jpg,Meme,Cat,Golden,Tabby,6,Selangor,4,"Sample shelter - Selangor"',
  'PF-02,pet02.jpg,Baby,Cat,Golden,Solid,3,Selangor,4,"Sample shelter - Selangor"',
  'PF-03,pet03.jpg,Kitty,Cat,Black,Solid,12,Selangor,4,"Sample shelter - Selangor"',
  'PF-04,pet04.jpg,Xiao Huang,Cat,Brown,Tabby,24,Selangor,4,"Sample shelter - Selangor"',
  'PF-05,pet05.jpg,Little Yellow Cat,Cat,Yellow,Tabby,3,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-06,pet06.jpg,Baby,Cat,Cream,Bicolor,2,Pulau Pinang,4,"Sample shelter - Pulau Pinang"',
  'PF-07,pet07.jpg,Cobey,Cat,Golden,Tabby,12,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-08,pet08.jpg,ABOTT,Cat,White,Solid,18,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-09,pet09.jpg,Piddi,Cat,Gray,Tabby,2,Selangor,4,"Sample shelter - Selangor"',
  'PF-10,pet10.jpg,Cedric Jones,Cat,Black,Bicolor,6,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-11,pet11.jpg,Oreo,Dog,Golden,Bicolor,36,Selangor,4,"Sample shelter - Selangor"',
  'PF-12,pet12.jpg,Kimberly,Dog,Golden,Solid,3,Pulau Pinang,4,"Sample shelter - Pulau Pinang"',
  'PF-13,pet13.jpg,Max,Dog,Black,Solid,78,Selangor,4,"Sample shelter - Selangor"',
  'PF-14,pet14.jpg,Blackie,Dog,Brown,Solid,8,Perak,4,"Sample shelter - Perak"',
  'PF-15,pet15.jpg,Jasz Michael,Dog,Gray,Mixed,60,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-16,pet16.jpg,CUTIE,Dog,White,Solid,4,Selangor,4,"Sample shelter - Selangor"',
  'PF-17,pet17.jpg,Poppy,Dog,Yellow,Solid,8,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-18,pet18.jpg,K-24 Captain Kips,Dog,Golden,Bicolor,12,Kuala Lumpur,4,"Sample shelter - Kuala Lumpur"',
  'PF-19,pet19.jpg,Johnny,Dog,Cream,Solid,11,Selangor,4,"Sample shelter - Selangor"',
  'PF-20,pet20.jpg,Xiao Gou,Dog,Brown,Bicolor,12,Johor,4,"Sample shelter - Johor"',
].join("\n");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function getClientKey(req: express.Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim().length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "default";
}

function checkRateLimit(clientKey: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const timestamps = (requestLogByClient.get(clientKey) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= RATE_LIMIT_MAX) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)
    );
    requestLogByClient.set(clientKey, timestamps);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  requestLogByClient.set(clientKey, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX - timestamps.length),
    retryAfterSeconds: 0,
  };
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function sanitizeAnimals(rawAnimals: unknown) {
  if (!Array.isArray(rawAnimals)) return [];
  return rawAnimals
    .slice(0, 60)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const id = String(record.id ?? "").trim();
      const name = String(record.name ?? "").trim();
      if (!id || !name) return null;
      return {
        id,
        name,
        type: String(record.type ?? "unknown").trim().toLowerCase(),
        coatColor: String(record.coatColor ?? ""),
        coatPattern: String(record.coatPattern ?? ""),
        ageMonths: Number(record.ageMonths ?? 0),
        state: String(record.state ?? record.shelterLocation ?? ""),
        waitingLabel: String(record.waitingLabel ?? "Waiting over 100 days in dataset"),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, model: "gemini-3.5-flash-lite" });
  });

  app.get("/api/sample-csv", (_req, res) => {
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="features.csv"'
    );
    res.send(SAMPLE_CSV_CONTENT);
  });

  app.post("/api/match", async (req, res) => {
    const clientKey = getClientKey(req);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      res.setHeader("Retry-After", String(rate.retryAfterSeconds));
      res.status(429).json({
        error: `Friendly rate limit reached (5 photo analyses per minute). Please wait ${rate.retryAfterSeconds}s or use the local trait matcher below.`,
        rateLimited: true,
        retryAfterSeconds: rate.retryAfterSeconds,
        remaining: 0,
        limit: RATE_LIMIT_MAX,
      });
      return;
    }

    try {
      const { imageBase64, mimeType, animals } = req.body ?? {};

      if (typeof imageBase64 !== "string" || imageBase64.trim().length < 20) {
        res.status(400).json({
          error: "Please upload a valid cat or dog photograph before matching.",
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }

      const normalizedMime =
        typeof mimeType === "string" && ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
          ? mimeType.toLowerCase() === "image/jpg"
            ? "image/jpeg"
            : mimeType.toLowerCase()
          : "image/jpeg";

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      if (cleanBase64.length > 10_000_000) {
        res.status(413).json({
          error: "The uploaded photo is too large. Please choose an image under 7 MB.",
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }

      const shelterCatalog = sanitizeAnimals(animals);
      if (shelterCatalog.length === 0) {
        res.status(400).json({
          error: "No shelter animals are currently loaded to match against.",
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }

      const ai = getGeminiClient();

      const catalogText = shelterCatalog
        .map(
          (a) =>
            `- ID: ${a.id} | Name: ${a.name} | Type: ${a.type} | Coat Color: ${a.coatColor} | Pattern: ${a.coatPattern} | Age: ${a.ageMonths} months | State: ${a.state}`
        )
        .join("\n");

      const prompt = [
        "Examine the uploaded photograph carefully. If it contains a dog or cat, describe ONLY observable visual features: species (dog or cat), coat color (choose closely from Golden, Black, Brown, Yellow, Cream, White, Gray), coat pattern (e.g. Solid, Tabby, Bicolor, Spotted, Mixed), likely visual breed traits, estimated age stage, and notable visible features.",
        "Do NOT invent medical conditions, personality claims, or rescue stories.",
        "Then compare this pet against the live dataset roster below and select the closest 3 matching profiles (same species first whenever available). Score each using Type (up to 40 pts), Coat Color (up to 35 pts), and Coat Pattern (up to 25 pts) for a total out of 100.",
        "Use ONLY valid animal IDs from the provided roster. Keep each explanation concise and strictly grounded in coat color, species, pattern, and age.",
        "If the photo clearly does not show a cat or dog, set detectedType to 'other' and leave matches empty.",
        "",
        "LIVE DATASET ROSTER:",
        catalogText,
      ].join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        system_instruction:
          "You are a careful visual pet-matching assistant for the PetRescue AI prototype using the PetFinder.my starter dataset. Describe only visible coat and species traits. Never fabricate medical conditions or rescue stories.",
        input: [
          {
            type: "image",
            mime_type: normalizedMime,
            data: cleanBase64,
          },
          {
            type: "text",
            text: prompt,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              detectedType: {
                type: "string",
                enum: ["dog", "cat", "other"],
                description: "Species detected in the uploaded image.",
              },
              coatColor: {
                type: "string",
                description: "Closest primary coat color (Golden, Black, Brown, Yellow, Cream, White, Gray).",
              },
              coatPattern: {
                type: "string",
                description: "Coat pattern such as Solid, Tabby, Bicolor, Spotted, or Mixed.",
              },
              breedTraits: {
                type: "array",
                items: { type: "string" },
                description: "2 to 3 visible coat or ear/muzzle traits.",
              },
              estimatedAge: {
                type: "string",
                description: "Approximate visual age stage (e.g. 'Young (3–12 months)' or 'Adult').",
              },
              distinguishingFeatures: {
                type: "string",
                description: "Brief note of visible markings or coat length.",
              },
              summary: {
                type: "string",
                description: "Two concise, factual sentences describing only visible traits.",
              },
              matches: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    animalId: {
                      type: "string",
                      description: "Exact ID from the provided roster.",
                    },
                    matchScore: {
                      type: "integer",
                      description: "Score out of 100 (Type 40 + Color 35 + Pattern 25).",
                    },
                    sharedTraits: {
                      type: "array",
                      items: { type: "string" },
                      description: "2 to 3 concise shared visible traits.",
                    },
                    explanation: {
                      type: "string",
                      description: "1 to 2 grounded sentences explaining why they match on species, coat color, pattern, or age.",
                    },
                  },
                  required: ["animalId", "matchScore", "sharedTraits", "explanation"],
                },
              },
            },
            required: [
              "detectedType",
              "coatColor",
              "coatPattern",
              "breedTraits",
              "estimatedAge",
              "distinguishingFeatures",
              "summary",
              "matches",
            ],
          },
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: "Gemini returned an empty response. You can use the local trait matcher below instead.",
          fallbackRecommended: true,
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }

      const parsed = JSON.parse(rawOutput);
      const validIds = new Set(shelterCatalog.map((a) => a.id));
      const safeMatches = Array.isArray(parsed.matches)
        ? parsed.matches
            .filter(
              (m: Record<string, unknown>) =>
                m && typeof m.animalId === "string" && validIds.has(m.animalId)
            )
            .slice(0, 3)
            .map((m: Record<string, unknown>) => ({
              animalId: String(m.animalId),
              matchScore: Math.min(100, Math.max(0, Math.round(Number(m.matchScore) || 60))),
              sharedTraits: Array.isArray(m.sharedTraits)
                ? m.sharedTraits.map((t) => String(t)).slice(0, 4)
                : [],
              explanation: String(m.explanation ?? ""),
            }))
        : [];

      res.json({
        model: "gemini-3.5-flash-lite",
        remaining: rate.remaining,
        limit: RATE_LIMIT_MAX,
        analysis: {
          detectedType:
            parsed.detectedType === "dog" || parsed.detectedType === "cat"
              ? parsed.detectedType
              : "other",
          coatColor: String(parsed.coatColor ?? "Unknown"),
          coatPattern: String(parsed.coatPattern ?? "Mixed"),
          breedTraits: Array.isArray(parsed.breedTraits)
            ? parsed.breedTraits.map((t: unknown) => String(t)).slice(0, 4)
            : [],
          estimatedAge: String(parsed.estimatedAge ?? "Not determined"),
          distinguishingFeatures: String(parsed.distinguishingFeatures ?? ""),
          summary: String(parsed.summary ?? ""),
          matches: safeMatches,
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to analyze pet photo.";
      const lowerMsg = message.toLowerCase();
      console.error("POST /api/match error:", error);

      if (
        lowerMsg.includes("api_key_invalid") ||
        lowerMsg.includes("permission_denied") ||
        lowerMsg.includes("gemini_api_key")
      ) {
        res.status(503).json({
          error:
            "AI photo matching is currently unavailable. Local matching is now active so you can keep exploring matches.",
          fallbackRecommended: true,
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }
      if (lowerMsg.includes("resource_exhausted") || lowerMsg.includes("429")) {
        res.status(429).json({
          error:
            "AI photo matching is temporarily busy. Local matching is now active so you can keep exploring matches right away.",
          fallbackRecommended: true,
          rateLimited: true,
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }
      if (
        lowerMsg.includes("404") ||
        lowerMsg.includes("not_found") ||
        lowerMsg.includes("not found") ||
        lowerMsg.includes("unsupported")
      ) {
        res.status(503).json({
          error:
            "AI photo matching is temporarily unavailable right now. Local matching is now active so you can match by species, coat color, and pattern.",
          fallbackRecommended: true,
          remaining: rate.remaining,
          limit: RATE_LIMIT_MAX,
        });
        return;
      }
      res.status(500).json({
        error:
          "We couldn't complete photo analysis right now. Local matching is now active so you can match by species, coat color, and pattern.",
        fallbackRecommended: true,
        remaining: rate.remaining,
        limit: RATE_LIMIT_MAX,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PetRescue AI server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
