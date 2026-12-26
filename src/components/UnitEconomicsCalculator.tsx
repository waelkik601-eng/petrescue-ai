import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

const DEFAULTS = {
  monthlyVisitors: 5000,
  conversionRatePct: 2.5,
  avgDonationUsd: 8,
  aiUsagePct: 35,
  aiCostPer1kUsd: 0.15,
  processingPct: 2.9,
  processingFixedUsd: 0.3,
};

export function UnitEconomicsCalculator() {
  const [monthlyVisitors, setMonthlyVisitors] = useState(DEFAULTS.monthlyVisitors);
  const [conversionRatePct, setConversionRatePct] = useState(DEFAULTS.conversionRatePct);
  const [avgDonationUsd, setAvgDonationUsd] = useState(DEFAULTS.avgDonationUsd);
  const [aiUsagePct, setAiUsagePct] = useState(DEFAULTS.aiUsagePct);
  const [aiCostPer1kUsd, setAiCostPer1kUsd] = useState(DEFAULTS.aiCostPer1kUsd);
  const [processingPct, setProcessingPct] = useState(DEFAULTS.processingPct);

  const metrics = useMemo(() => {
    const donors = Math.round(monthlyVisitors * (conversionRatePct / 100));
    const gross = donors * avgDonationUsd;
    const aiAnalyses = Math.round(monthlyVisitors * (aiUsagePct / 100));
    const aiCost = (aiAnalyses / 1000) * aiCostPer1kUsd;
    const processingCost =
      donors > 0 ? gross * (processingPct / 100) + donors * DEFAULTS.processingFixedUsd : 0;
    const totalCost = aiCost + processingCost;
    const netMargin = gross - totalCost;
    const netMarginPct = gross > 0 ? (netMargin / gross) * 100 : 0;
    const aiSharePct = gross > 0 ? (aiCost / gross) * 100 : 0;
    const procSharePct = gross > 0 ? (processingCost / gross) * 100 : 0;

    return {
      donors,
      gross,
      aiAnalyses,
      aiCost,
      processingCost,
      totalCost,
      netMargin,
      netMarginPct,
      aiSharePct,
      procSharePct,
    };
  }, [monthlyVisitors, conversionRatePct, avgDonationUsd, aiUsagePct, aiCostPer1kUsd, processingPct]);

  const handleReset = () => {
    setMonthlyVisitors(DEFAULTS.monthlyVisitors);
    setConversionRatePct(DEFAULTS.conversionRatePct);
    setAvgDonationUsd(DEFAULTS.avgDonationUsd);
    setAiUsagePct(DEFAULTS.aiUsagePct);
    setAiCostPer1kUsd(DEFAULTS.aiCostPer1kUsd);
    setProcessingPct(DEFAULTS.processingPct);
  };

  const netBarWidth = Math.max(0, Math.min(100, metrics.netMarginPct));
  const procBarWidth = Math.max(0, Math.min(100 - netBarWidth, metrics.procSharePct));
  const aiBarWidth = Math.max(0, Math.min(100 - netBarWidth - procBarWidth, metrics.aiSharePct));

  return (
    <section
      aria-labelledby="unit-economics-heading"
      className="mt-14 pt-12 border-t border-[#E4E0D8]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1F4A3E] mb-1.5">
            Planning Estimate · Illustrative only
          </p>
          <h2
            id="unit-economics-heading"
            className="font-serif text-3xl font-medium tracking-tight text-[#1C1B18]"
          >
            Shelter Unit Economics Calculator
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C5952]">
            Explore how low-cost Gemini vision calls (<span className="font-mono">gemini-2.5-flash-lite</span>)
            and simple payment fees affect estimated monthly net proceeds. All outputs are
            planning estimates, not guaranteed fundraising results.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#E4E0D8] bg-white text-[#1C1B18] hover:border-[#1F4A3E] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset defaults
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Inputs */}
        <div className="lg:col-span-6 rounded-xl border border-[#E4E0D8] bg-white p-6 space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="calc-visitors" className="font-medium text-[#1C1B18]">
                Monthly website visitors
              </label>
              <span className="font-mono text-[#1F4A3E] tabular-nums">
                {monthlyVisitors.toLocaleString()}
              </span>
            </div>
            <input
              id="calc-visitors"
              type="range"
              min={500}
              max={50000}
              step={500}
              value={monthlyVisitors}
              onChange={(e) => setMonthlyVisitors(Number(e.target.value))}
              className="w-full accent-[#1F4A3E] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="calc-conversion" className="font-medium text-[#1C1B18]">
                Visitor-to-donor conversion rate
              </label>
              <span className="font-mono text-[#1F4A3E] tabular-nums">
                {conversionRatePct.toFixed(1)}%
              </span>
            </div>
            <input
              id="calc-conversion"
              type="range"
              min={0.2}
              max={10}
              step={0.1}
              value={conversionRatePct}
              onChange={(e) => setConversionRatePct(Number(e.target.value))}
              className="w-full accent-[#1F4A3E] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="calc-avg-donation" className="font-medium text-[#1C1B18]">
                Average donation amount (USD)
              </label>
              <span className="font-mono text-[#1F4A3E] tabular-nums">
                ${avgDonationUsd.toFixed(2)}
              </span>
            </div>
            <input
              id="calc-avg-donation"
              type="range"
              min={2}
              max={50}
              step={1}
              value={avgDonationUsd}
              onChange={(e) => setAvgDonationUsd(Number(e.target.value))}
              className="w-full accent-[#1F4A3E] cursor-pointer"
            />
          </div>

          <div className="pt-4 border-t border-[#EFECE6] grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="calc-ai-pct"
                className="block text-xs font-medium text-[#5C5952] mb-1"
              >
                Visitors using AI (%)
              </label>
              <input
                id="calc-ai-pct"
                type="number"
                min={0}
                max={100}
                step={5}
                value={aiUsagePct}
                onChange={(e) =>
                  setAiUsagePct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full px-3 py-2 text-sm rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
              />
            </div>

            <div>
              <label
                htmlFor="calc-ai-cost"
                className="block text-xs font-medium text-[#5C5952] mb-1"
              >
                AI $/1,000 checks
              </label>
              <input
                id="calc-ai-cost"
                type="number"
                min={0}
                max={10}
                step={0.05}
                value={aiCostPer1kUsd}
                onChange={(e) => setAiCostPer1kUsd(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
              />
            </div>

            <div>
              <label
                htmlFor="calc-proc-pct"
                className="block text-xs font-medium text-[#5C5952] mb-1"
              >
                Card fee % (+$0.30)
              </label>
              <input
                id="calc-proc-pct"
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={processingPct}
                onChange={(e) =>
                  setProcessingPct(Math.max(0, Math.min(15, Number(e.target.value) || 0)))
                }
                className="w-full px-3 py-2 text-sm rounded-md border border-[#E4E0D8] bg-[#F9F8F6] text-[#1C1B18] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F4A3E]"
              />
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="lg:col-span-6 rounded-xl border border-[#E4E0D8] bg-[#F9F8F6] p-6 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E4E0D8]">
            <div>
              <p className="text-xs font-medium text-[#736E66]">
                Estimated net monthly margin to shelter
              </p>
              <p className="mt-1 font-serif text-4xl font-medium text-[#1F4A3E] tabular-nums">
                ${metrics.netMargin.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <span className="text-sm font-semibold text-[#1C1B18] tabular-nums">
              {metrics.netMarginPct.toFixed(1)}% of gross (est.)
            </span>
          </div>

          {/* Stacked visual bar */}
          <div>
            <div
              className="h-3.5 w-full rounded-full bg-[#E4E0D8] overflow-hidden flex"
              role="img"
              aria-label={`Estimated allocation: ${netBarWidth.toFixed(1)}% net to shelter, ${procBarWidth.toFixed(1)}% payment fees, ${aiBarWidth.toFixed(1)}% AI matching`}
            >
              <div
                className="h-full bg-[#1F4A3E] transition-all duration-200"
                style={{ width: `${netBarWidth}%` }}
              />
              <div
                className="h-full bg-[#B46927] transition-all duration-200"
                style={{ width: `${procBarWidth}%` }}
              />
              <div
                className="h-full bg-[#6B7680] transition-all duration-200"
                style={{ width: `${aiBarWidth}%` }}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#5C5952]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1F4A3E]" aria-hidden="true" />
                Net to shelter ({netBarWidth.toFixed(1)}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#B46927]" aria-hidden="true" />
                Processing fees ({metrics.procSharePct.toFixed(1)}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#6B7680]" aria-hidden="true" />
                AI matching ({metrics.aiSharePct.toFixed(2)}%)
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-4 pt-2 text-sm">
            <div className="p-3.5 rounded-lg bg-white border border-[#E4E0D8]">
              <dt className="text-xs text-[#736E66]">Estimated donors / mo</dt>
              <dd className="mt-1 font-semibold text-[#1C1B18] tabular-nums">
                {metrics.donors.toLocaleString()}
              </dd>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-[#E4E0D8]">
              <dt className="text-xs text-[#736E66]">Estimated gross donations</dt>
              <dd className="mt-1 font-semibold text-[#1C1B18] tabular-nums">
                ${metrics.gross.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </dd>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-[#E4E0D8]">
              <dt className="text-xs text-[#736E66]">Est. card fees</dt>
              <dd className="mt-1 font-semibold text-[#1C1B18] tabular-nums">
                ${metrics.processingCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </dd>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-[#E4E0D8]">
              <dt className="text-xs text-[#736E66]">
                Est. AI cost ({metrics.aiAnalyses.toLocaleString()} checks)
              </dt>
              <dd className="mt-1 font-semibold text-[#1C1B18] tabular-nums">
                ${metrics.aiCost.toFixed(2)}
              </dd>
            </div>
          </dl>

          <p className="text-xs text-[#736E66] leading-relaxed">
            Estimate only: excludes hosting, shelter staff time, taxes, and refunds. Local button
            fallback incurs $0 AI cost.
          </p>
        </div>
      </div>
    </section>
  );
}
