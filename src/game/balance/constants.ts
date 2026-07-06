/**
 * All tunable gameplay numbers live here so balancing never requires touching logic.
 * Times are in GAME SECONDS unless noted. The engine advances game time by
 * dt * speed each real second, so 1x speed == real time.
 */

export const BALANCE = {
  // --- Day / clock ------------------------------------------------------
  dayLengthSec: 150, // one business day at 1x speed (~2.5 min)
  openPhaseFrac: { breakfast: 0.22, lunch: 0.5, dinner: 0.82, late: 1 }, // cumulative
  offlineCapHours: 8, // max hours of idle earnings banked

  // --- Customers --------------------------------------------------------
  baseSpawnIntervalSec: 9, // seconds between arrivals at reputation 0, popularity 1
  minSpawnIntervalSec: 1.6,
  reputationSpawnBoost: 0.12, // each star tightens interval by this fraction
  queueMax: 8,
  seatDecisionSec: 1.8, // time to browse menu after being seated
  eatDurationSec: 6, // base eating time
  patienceWalkoutPenalty: 6, // reputation-ish points lost via bad review on walkout

  // --- Kitchen ----------------------------------------------------------
  basePrepSec: 3.0,
  baseBakeSec: 5.0,
  perfectHoldSec: 3.0, // window a baked pizza stays perfect before temp decays
  tempDecayPerSec: 0.09, // quality lost per second past the hold window
  autoServeSkillFactor: 0.9, // how promptly chefs serve vs perfect window

  // --- Quality thresholds (0..1) ---------------------------------------
  quality: {
    undercooked: 0.35,
    ok: 0.6,
    good: 0.78,
    perfect: 0.9,
    golden: 0.985, // rare
  },

  // --- Economy ----------------------------------------------------------
  startingCash: 260,
  startingGems: 15,
  tipMaxFrac: 0.28, // best case tip as fraction of bill
  baseRentPerDay: 40,
  utilitiesPerDay: 12,
  restockFreshness: 1,
  spoilagePerDay: 0.14, // freshness lost per in-game day
  bulkDiscountStep: 0.04, // per bulk tier
  marketVolatility: 0.18, // +/- price swing amplitude

  // --- Reputation -------------------------------------------------------
  reputationInertia: 0.06, // how fast displayed stars chase the rolling average
  reviewChanceBase: 0.35,
  trendingDecayPerDay: 0.5,

  // --- Employees --------------------------------------------------------
  energyDrainPerSec: 0.012,
  energyRestPerSec: 0.05, // when idle / off shift
  moodDriftPerSec: 0.008,
  resignMoodThreshold: 0.12,
  trainCostPerLevel: 120,
  trainSkillGain: 0.12,
  applicantPoolSize: 4,
  applicantRefreshDay: 1, // new applicants each day

  // --- XP / leveling ----------------------------------------------------
  xpPerCustomer: 6,
  xpPerfectBonus: 5,
  xpGoldenBonus: 20,
  gemsPerLevel: 3,

  // --- Autosave ---------------------------------------------------------
  autosaveIntervalSec: 8, // real seconds
} as const;

export const STAR_LABELS = ['Unknown', 'Struggling', 'Getting Known', 'Popular', 'Renowned', 'Legendary'];
