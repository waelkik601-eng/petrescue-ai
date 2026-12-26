export function HowFundsReachShelters() {
  const stages = [
    {
      number: "01",
      title: "Direct pledge & certificate",
      description:
        "In production, a donor picks a specific long-waiting pet or upkeep fund ($2, $5, $10, custom, or $5/month steady care) and receives a timestamped receipt and shareable Digital Appreciation Certificate.",
    },
    {
      number: "02",
      title: "Low-cost matching & payment routing",
      description:
        "Donations route through a standard payment processor while lightweight vision calls (gemini-2.5-flash-lite) and the browser fallback keep operating overhead to fractions of a cent per visit.",
    },
    {
      number: "03",
      title: "Published receipts & updates",
      description:
        "Partner shelters batch payouts monthly and upload simple food, litter, or upkeep receipts next to each fund. In this hackathon prototype, all donations and transfers are simulated.",
    },
  ];

  return (
    <section
      id="how-funds-reach"
      className="py-16 lg:py-20 bg-white border-b border-[#E4E0D8]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1F4A3E] mb-2">
              Trust & Transparency · Prototype model
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#1C1B18] text-balance">
              How funds reach shelters
            </h2>
          </div>
          <p className="text-xs text-[#736E66] max-w-sm">
            Proposed disbursement flow for verified Malaysian partner shelters. No real payments
            are collected in this prototype preview.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stages.map((stage) => (
            <div
              key={stage.number}
              className="rounded-xl border border-[#E4E0D8] bg-[#F9F8F6] p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs font-medium text-[#1F4A3E] tabular-nums mb-3">
                  Step {stage.number}
                </p>
                <h3 className="font-serif text-xl font-medium text-[#1C1B18]">
                  {stage.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C5952]">
                  {stage.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
