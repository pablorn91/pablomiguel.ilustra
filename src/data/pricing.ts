export type Currency = "USD" | "EUR";
export type ProjectType = "picture_book" | "short_story" | "cover_only" | "character_sheet";
export type ComplexityType = "spot" | "full_page" | "spread";
export type TimelineType = "standard" | "rush";
export type ExtraKey = "character_design" | "wrap_cover" | "book_layout" | "commercial_rights";

export interface QuoteCalculatorConfig {
  projectType: ProjectType;
  illustrationsCount: number;
  complexity: ComplexityType;
  extras: ExtraKey[];
  timeline: TimelineType;
}

export interface PriceRange {
  min: number;
  max: number;
}

export interface EstimateResult {
  min: number;
  max: number;
  base: PriceRange;
  illustrations: PriceRange;
  extras: PriceRange;
  rushMultiplier: number;
  estimatedWeeks: string;
}

const RATES: Record<
  Currency,
  {
    projectBase: Record<ProjectType, PriceRange>;
    perIllustration: Record<ComplexityType, PriceRange>;
    extras: Record<Exclude<ExtraKey, "commercial_rights">, PriceRange>;
  }
> = {
  USD: {
    projectBase: {
      picture_book: { min: 50, max: 70 },
      short_story: { min: 30, max: 60 },
      cover_only: { min: 20, max: 50 },
      character_sheet: { min: 20, max: 100 },
    },
    perIllustration: {
      spot: { min: 30, max: 45 },
      full_page: { min: 50, max: 60 },
      spread: { min: 60, max: 70 },
    },
    extras: {
      character_design: { min: 20, max: 100 },
      wrap_cover: { min: 40, max: 50 },
      book_layout: { min: 40, max: 50 },
    },
  },
  EUR: {
   projectBase: {
    picture_book: { min: 46, max: 64 },
    short_story: { min: 28, max: 55 },
    cover_only: { min: 18, max: 46 },
    character_sheet: { min: 18, max: 92 },
  },
  perIllustration: {
    spot: { min: 28, max: 41 },
    full_page: { min: 46, max: 55 },
    spread: { min: 55, max: 64 },
  },
  extras: {
    character_design: { min: 18, max: 92 },
    wrap_cover: { min: 37, max: 46 },
    book_layout: { min: 37, max: 46 },
  },
  },
};

function roundToNearestTen(value: number): number {
  return Math.round(value / 10) * 10;
}

export function calculateBookEstimate(
  config: QuoteCalculatorConfig,
  currency: Currency
): EstimateResult {
  const table = RATES[currency];
  const base = table.projectBase[config.projectType];

  const count =
    config.projectType === "cover_only" || config.projectType === "character_sheet"
      ? 0
      : Math.max(1, Math.min(40, Math.round(config.illustrationsCount)));

  const unit = table.perIllustration[config.complexity];
  const illustrations: PriceRange = {
    min: unit.min * count,
    max: unit.max * count,
  };

  let extrasMin = 0;
  let extrasMax = 0;

  for (const extra of config.extras) {
    if (extra !== "commercial_rights") {
      extrasMin += table.extras[extra].min;
      extrasMax += table.extras[extra].max;
    }
  }

  let subtotalMin = base.min + illustrations.min + extrasMin;
  let subtotalMax = base.max + illustrations.max + extrasMax;

  if (config.extras.includes("commercial_rights")) {
    const rightsMin = subtotalMin * 0.25;
    const rightsMax = subtotalMax * 0.25;
    extrasMin += rightsMin;
    extrasMax += rightsMax;
    subtotalMin += rightsMin;
    subtotalMax += rightsMax;
  }

  const rushMultiplier = config.timeline === "rush" ? 1.25 : 1;

  const min = roundToNearestTen(subtotalMin * rushMultiplier);
  const max = roundToNearestTen(subtotalMax * rushMultiplier);

  let estimatedWeeks = "6–10";
  if (config.projectType === "cover_only" || config.projectType === "character_sheet") {
    estimatedWeeks = config.timeline === "rush" ? "1–2" : "2–3";
  } else if (count <= 8) {
    estimatedWeeks = config.timeline === "rush" ? "2–3" : "3–5";
  } else if (count <= 16) {
    estimatedWeeks = config.timeline === "rush" ? "3–5" : "5–8";
  } else {
    estimatedWeeks = config.timeline === "rush" ? "5–7" : "8–12";
  }

  return {
    min,
    max,
    base,
    illustrations,
    extras: {
      min: roundToNearestTen(extrasMin),
      max: roundToNearestTen(extrasMax),
    },
    rushMultiplier,
    estimatedWeeks,
  };
}

export function formatMoney(amount: number, currency: Currency): string {
  const symbol = currency === "USD" ? "$" : "€";
  return `${symbol}${amount.toLocaleString("en-US")}`;
}
