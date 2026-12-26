import { Heart } from "lucide-react";
import { Campaign, ShelterAnimal } from "../types";
import { CoatPortrait } from "./CoatPortrait";

interface CampaignsSectionProps {
  campaigns: Campaign[];
  animals: ShelterAnimal[];
  onOpenCampaignDonate: (campaign: Campaign) => void;
}

const CAMPAIGN_PHOTO_IDS: Record<string, string[]> = {
  "camp-food": ["PF-01", "PF-05", "PF-06", "PF-07"],
  "camp-shelter": ["PF-10", "PF-12", "PF-17", "PF-19"],
};

export function CampaignsSection({
  campaigns,
  animals,
  onOpenCampaignDonate,
}: CampaignsSectionProps) {
  return (
    <section
      id="campaigns"
      className="py-16 lg:py-20 bg-[#F2EFE9]/70 border-y border-[#E4E0D8]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium text-[#1F4A3E] mb-2">
            Campaigns · Demo data
          </p>
          <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#1C1B18] text-balance">
            Sample support funds (simulated)
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#5C5952]">
            All targets, totals, and supporter counts below are labelled demo data illustrating how
            transparent micro-giving could be tracked. Donations are simulated and generate a
            prototype certificate.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campaigns.map((campaign) => {
            const percentage = Math.min(
              100,
              Math.round((campaign.raisedAmount / campaign.goalAmount) * 100)
            );
            const photoIds = CAMPAIGN_PHOTO_IDS[campaign.id] ?? ["PF-01", "PF-06", "PF-17", "PF-19"];
            const previewPets = photoIds
              .map((id) => animals.find((a) => a.id === id))
              .filter((a): a is ShelterAnimal => Boolean(a));

            return (
              <article
                key={campaign.id}
                className="rounded-xl border border-[#E4E0D8] bg-white overflow-hidden flex flex-col justify-between"
              >
                {/* Clean 4-photo strip of real dataset pets */}
                {previewPets.length > 0 && (
                  <div className="grid grid-cols-4 gap-0.5 bg-[#E4E0D8] h-28 sm:h-32">
                    {previewPets.map((pet) => (
                      <div key={pet.id} className="relative overflow-hidden bg-[#EFECE6]">
                        <CoatPortrait animal={pet} compact />
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <p className="text-xs font-medium text-[#736E66]">
                      Demo data · {campaign.category} · {campaign.shelterScope}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#1C1B18]">
                      {campaign.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5952]">
                      {campaign.description}
                    </p>

                    <div className="mt-6">
                      <div className="flex items-baseline justify-between gap-4 text-sm mb-2">
                        <div>
                          <span className="font-semibold text-[#1C1B18] tabular-nums">
                            ${campaign.raisedAmount.toLocaleString()}
                          </span>{" "}
                          <span className="text-[#5C5952] tabular-nums">
                            of ${campaign.goalAmount.toLocaleString()} (Demo data)
                          </span>
                        </div>
                        <span className="font-medium text-[#1F4A3E] tabular-nums">
                          {percentage}%
                        </span>
                      </div>

                      <div
                        className="h-2.5 w-full rounded-full bg-[#EFECE6] overflow-hidden"
                        role="progressbar"
                        aria-valuenow={percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${campaign.title} simulated progress`}
                      >
                        <div
                          className="h-full rounded-full bg-[#1F4A3E] transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-xs text-[#736E66]">
                        <span className="tabular-nums">
                          {campaign.supportersCount} demo supporters
                        </span>
                        <span>{campaign.allocationSummary}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#5C5952]">
                      $2, $5, $10, Custom, or $5/month steady care
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenCampaignDonate(campaign)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md bg-[#1F4A3E] text-white hover:bg-[#16362D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      Support Fund
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
