import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, Check, Download, FileSpreadsheet, RotateCcw, Upload } from "lucide-react";
import { ShelterAnimal } from "../types";
import { formatAgeMonths } from "../data/seedData";
import { CsvParseResult, parseFeaturesCsv } from "../utils/csv";
import { UnitEconomicsCalculator } from "./UnitEconomicsCalculator";

interface ShelterPortalProps {
  currentAnimals: ShelterAnimal[];
  isCustomRoster: boolean;
  onApplyRoster: (animals: ShelterAnimal[], mode: "replace" | "append") => void;
  onResetSample: () => void;
  onBackHome: () => void;
}

export function ShelterPortal({
  currentAnimals,
  isCustomRoster,
  onApplyRoster,
  onResetSample,
  onBackHome,
}: ShelterPortalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const handleFile = async (file: File) => {
    setStatusMessage("");
    if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
      setParseResult({
        animals: [],
        errors: ["Please upload a valid .csv file (for example, features.csv)."],
        headers: [],
      });
      return;
    }

    const text = await file.text();
    const parsed = parseFeaturesCsv(text);
    setUploadedFileName(file.name);
    setParseResult(parsed);
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const applyImport = (mode: "replace" | "append") => {
    if (!parseResult || parseResult.animals.length === 0) return;
    onApplyRoster(parseResult.animals, mode);
    setStatusMessage(
      mode === "replace"
        ? `Replaced the active catalog with ${parseResult.animals.length} profiles from ${uploadedFileName}.`
        : `Added ${parseResult.animals.length} profiles from ${uploadedFileName} to the active catalog.`
    );
  };

  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C5952] hover:text-[#1C1B18] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore & Matcher
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4E0D8]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1F4A3E] mb-2">For Shelters</p>
            <h1 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#1C1B18] text-balance">
              Upload features.csv & estimate unit economics
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#5C5952]">
              Upload your shelter roster CSV to populate both the Explore Animals grid and the
              Gemini / local trait matcher dynamically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/api/sample-csv"
              download="features.csv"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-[#E4E0D8] bg-white text-[#1C1B18] hover:border-[#1F4A3E] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-[#1F4A3E]" />
              Download sample features.csv
            </a>
            {isCustomRoster && (
              <button
                type="button"
                onClick={() => {
                  onResetSample();
                  setParseResult(null);
                  setUploadedFileName("");
                  setStatusMessage("Restored the 20 PetFinder.my starter profiles.");
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-[#E4E0D8] bg-[#F2EFE9] text-[#1C1B18] hover:bg-[#E7E3DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset to 20 starter profiles
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Upload zone */}
          <div className="lg:col-span-5 space-y-6">
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={onInputChange}
              className="hidden"
              aria-label="Upload shelter features.csv file"
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              className={`rounded-xl border border-dashed p-10 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4A3E] ${
                dragging
                  ? "border-[#1F4A3E] bg-[#EBF1EF]"
                  : "border-[#CFC9BE] bg-white hover:border-[#1F4A3E]/60"
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#F9F8F6] border border-[#E4E0D8] mx-auto flex items-center justify-center text-[#1F4A3E] mb-4">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <p className="text-base font-semibold text-[#1C1B18]">
                {uploadedFileName ? uploadedFileName : "Drop features.csv here"}
              </p>
              <p className="mt-1.5 text-sm text-[#5C5952]">
                UTF-8 CSV file with a header row. Parsed locally in your browser.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#F9F8F6] border border-[#E4E0D8] text-sm font-medium text-[#1C1B18]">
                <Upload className="w-4 h-4 text-[#1F4A3E]" />
                Select CSV File
              </span>
            </div>

            <div className="rounded-xl border border-[#E4E0D8] bg-white p-6">
              <h2 className="font-serif text-lg font-medium text-[#1C1B18] mb-3">
                Supported CSV columns
              </h2>
              <p className="text-xs text-[#5C5952] mb-4">
                Only <span className="font-mono text-[#1C1B18]">name</span> is required. Uploaded
                filenames (<span className="font-mono text-[#1C1B18]">pet01.jpg</span>–
                <span className="font-mono text-[#1C1B18]">pet20.jpg</span>) automatically match
                the real dataset photos.
              </p>
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EFECE6]">
                  <dt className="font-mono text-[#1C1B18]">filename</dt>
                  <dd className="text-[#5C5952] text-right">pet01.jpg .. pet20.jpg</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EFECE6]">
                  <dt className="font-mono text-[#1C1B18]">name</dt>
                  <dd className="text-[#5C5952] text-right">Required · Pet name</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EFECE6]">
                  <dt className="font-mono text-[#1C1B18]">type</dt>
                  <dd className="text-[#5C5952] text-right">Cat or Dog</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EFECE6]">
                  <dt className="font-mono text-[#1C1B18]">coat_color, coat_pattern</dt>
                  <dd className="text-[#5C5952] text-right">e.g. Golden, Tabby</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EFECE6]">
                  <dt className="font-mono text-[#1C1B18]">age_months</dt>
                  <dd className="text-[#5C5952] text-right">Numeric age in months</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-mono text-[#1C1B18]">state, adoption_speed</dt>
                  <dd className="text-[#5C5952] text-right">e.g. Selangor, 4</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Preview & active roster */}
          <div className="lg:col-span-7 space-y-6">
            {statusMessage && (
              <div className="rounded-lg bg-[#EBF1EF] border border-[#C9DBD5] p-4 flex items-center gap-3 text-sm font-medium text-[#1F4A3E]">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {parseResult && parseResult.errors.length > 0 && (
              <div className="rounded-lg bg-[#FDF3EE] border border-[#ECCAB9] p-4 space-y-1">
                {parseResult.errors.map((err, i) => (
                  <p key={i} className="text-sm text-[#7A271A] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{err}</span>
                  </p>
                ))}
              </div>
            )}

            {parseResult && parseResult.animals.length > 0 && (
              <div className="rounded-xl border border-[#E4E0D8] bg-white overflow-hidden">
                <div className="p-5 border-b border-[#E4E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-xl font-medium text-[#1C1B18]">
                      Ready to import {parseResult.animals.length} profiles
                    </h2>
                    <p className="text-xs text-[#5C5952] mt-0.5">
                      Review parsed rows below, then replace or append to the live roster.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => applyImport("append")}
                      className="px-4 py-2 text-sm font-medium rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] hover:border-[#1F4A3E] transition-colors cursor-pointer"
                    >
                      Add to Roster
                    </button>
                    <button
                      type="button"
                      onClick={() => applyImport("replace")}
                      className="px-4 py-2 text-sm font-medium rounded-md bg-[#1F4A3E] text-white hover:bg-[#16362D] transition-colors cursor-pointer"
                    >
                      Replace Roster
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F9F8F6] text-xs font-medium text-[#5C5952] border-b border-[#E4E0D8]">
                      <tr>
                        <th className="py-3 px-4">File</th>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4">Coat</th>
                        <th className="py-3 px-4">State</th>
                        <th className="py-3 px-4 text-right">Age</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE6]">
                      {parseResult.animals.slice(0, 12).map((row) => (
                        <tr key={`${row.id}-${row.filename}`} className="hover:bg-[#F9F8F6]/70">
                          <td className="py-3 px-4 font-mono text-xs text-[#5C5952]">
                            {row.filename}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#1C1B18]">{row.name}</td>
                          <td className="py-3 px-4 capitalize text-[#5C5952]">{row.type}</td>
                          <td className="py-3 px-4 text-[#5C5952]">{row.coatColor}</td>
                          <td className="py-3 px-4 text-[#5C5952]">{row.state}</td>
                          <td className="py-3 px-4 text-right tabular-nums text-[#5C5952]">
                            {row.ageMonths}m
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Published roster */}
            <div className="rounded-xl border border-[#E4E0D8] bg-white overflow-hidden">
              <div className="p-5 border-b border-[#E4E0D8] flex items-baseline justify-between">
                <h2 className="font-serif text-xl font-medium text-[#1C1B18]">
                  Active roster ({currentAnimals.length})
                </h2>
                <span className="text-xs text-[#5C5952]">
                  {isCustomRoster ? "Custom CSV" : "PetFinder.my starter · Demo data"}
                </span>
              </div>
              <div className="overflow-x-auto max-h-[380px]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F9F8F6] text-xs font-medium text-[#5C5952] border-b border-[#E4E0D8] sticky top-0">
                    <tr>
                      <th className="py-3 px-4">File</th>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Type · Coat</th>
                      <th className="py-3 px-4">State</th>
                      <th className="py-3 px-4 text-right">Age</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6]">
                    {currentAnimals.map((animal) => (
                      <tr key={animal.id}>
                        <td className="py-2.5 px-4 font-mono text-xs text-[#736E66]">
                          {animal.filename}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-[#1C1B18]">{animal.name}</td>
                        <td className="py-2.5 px-4 text-[#5C5952]">
                          {animal.type === "cat" ? "Cat" : "Dog"} · {animal.coatColor}
                        </td>
                        <td className="py-2.5 px-4 text-[#5C5952]">{animal.state}</td>
                        <td className="py-2.5 px-4 text-right tabular-nums text-[#5C5952]">
                          {formatAgeMonths(animal.ageMonths)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Shelter Unit Economics Calculator */}
        <UnitEconomicsCalculator />
      </div>
    </section>
  );
}
