import { EngagementCounters, EngagementEventType, EngagementState } from "../types";

export const ENGAGEMENT_STORAGE_KEY = "petrescue_engagement_live_v1";

/**
 * Clearly labelled baseline DEMO statistics so the funnel and campaign charts
 * are immediately readable. Live session events performed by the visitor are
 * stored separately in localStorage and summed in real time.
 */
export const DEMO_BASELINE_ENGAGEMENT: EngagementCounters = {
  match_completed: 142,
  animal_profile_viewed: 98,
  support_clicked: 41,
  donation_amount_selected: 36,
  donation_completed: 24,
  certificate_generated: 24,
  certificate_shared: 11,
  oneTimeCount: 17,
  oneTimeAmount: 108,
  monthlyCount: 7,
  monthlyAmount: 35,
  animalViews: {
    "PF-01": 18,
    "PF-17": 15,
    "PF-05": 13,
    "PF-06": 11,
    "PF-10": 9,
    "PF-19": 8,
    "PF-11": 6,
    "PF-03": 5,
    "PF-13": 4,
    "PF-18": 4,
    "PF-08": 3,
    "PF-20": 2,
  },
  animalSupportCount: {
    "PF-01": 5,
    "PF-17": 4,
    "PF-05": 3,
    "PF-10": 2,
    "PF-06": 2,
    "PF-19": 2,
    "PF-13": 1,
  },
  animalSupportAmount: {
    "PF-01": 27,
    "PF-17": 25,
    "PF-05": 15,
    "PF-10": 12,
    "PF-06": 10,
    "PF-19": 10,
    "PF-13": 5,
  },
  campaignClicks: {
    "camp-food": 26,
    "camp-shelter": 19,
  },
  campaignDonations: {
    "camp-food": 9,
    "camp-shelter": 6,
  },
  amountSelections: {
    "$2": 6,
    "$5": 13,
    "$10": 7,
    Custom: 3,
    "$5/mo": 7,
  },
};

export function createEmptyLiveState(): EngagementState {
  return {
    match_completed: 0,
    animal_profile_viewed: 0,
    support_clicked: 0,
    donation_amount_selected: 0,
    donation_completed: 0,
    certificate_generated: 0,
    certificate_shared: 0,
    oneTimeCount: 0,
    oneTimeAmount: 0,
    monthlyCount: 0,
    monthlyAmount: 0,
    animalViews: {},
    animalSupportCount: {},
    animalSupportAmount: {},
    campaignClicks: {},
    campaignDonations: {},
    amountSelections: {},
    recentEvents: [],
  };
}

export function loadLiveEngagement(): EngagementState {
  try {
    const raw = localStorage.getItem(ENGAGEMENT_STORAGE_KEY);
    if (!raw) return createEmptyLiveState();
    const parsed = JSON.parse(raw) as Partial<EngagementState>;
    return {
      ...createEmptyLiveState(),
      ...parsed,
      animalViews: parsed.animalViews ?? {},
      animalSupportCount: parsed.animalSupportCount ?? {},
      animalSupportAmount: parsed.animalSupportAmount ?? {},
      campaignClicks: parsed.campaignClicks ?? {},
      campaignDonations: parsed.campaignDonations ?? {},
      amountSelections: parsed.amountSelections ?? {},
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents.slice(0, 10) : [],
    };
  } catch {
    return createEmptyLiveState();
  }
}

export function saveLiveEngagement(state: EngagementState): void {
  try {
    localStorage.setItem(ENGAGEMENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function mergeRecordMaps(
  base: Record<string, number>,
  live: Record<string, number>
): Record<string, number> {
  const merged: Record<string, number> = { ...base };
  for (const [key, value] of Object.entries(live)) {
    merged[key] = (merged[key] ?? 0) + value;
  }
  return merged;
}

export function combineEngagement(
  base: EngagementCounters,
  live: EngagementState
): EngagementCounters {
  return {
    match_completed: base.match_completed + live.match_completed,
    animal_profile_viewed: base.animal_profile_viewed + live.animal_profile_viewed,
    support_clicked: base.support_clicked + live.support_clicked,
    donation_amount_selected: base.donation_amount_selected + live.donation_amount_selected,
    donation_completed: base.donation_completed + live.donation_completed,
    certificate_generated: base.certificate_generated + live.certificate_generated,
    certificate_shared: base.certificate_shared + live.certificate_shared,
    oneTimeCount: base.oneTimeCount + live.oneTimeCount,
    oneTimeAmount: base.oneTimeAmount + live.oneTimeAmount,
    monthlyCount: base.monthlyCount + live.monthlyCount,
    monthlyAmount: base.monthlyAmount + live.monthlyAmount,
    animalViews: mergeRecordMaps(base.animalViews, live.animalViews),
    animalSupportCount: mergeRecordMaps(base.animalSupportCount, live.animalSupportCount),
    animalSupportAmount: mergeRecordMaps(base.animalSupportAmount, live.animalSupportAmount),
    campaignClicks: mergeRecordMaps(base.campaignClicks, live.campaignClicks),
    campaignDonations: mergeRecordMaps(base.campaignDonations, live.campaignDonations),
    amountSelections: mergeRecordMaps(base.amountSelections, live.amountSelections),
  };
}

export function appendActivity(
  state: EngagementState,
  type: EngagementEventType,
  label: string,
  detail?: string
): EngagementState {
  const entry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    label,
    detail,
    timestamp: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
  return {
    ...state,
    recentEvents: [entry, ...state.recentEvents].slice(0, 8),
  };
}
