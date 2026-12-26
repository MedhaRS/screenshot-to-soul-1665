/**
 * Stress risk assessment: RULE-BASED DEMONSTRATION.
 *
 * This module is the single place where a risk category is decided. It is a
 * transparent points-based rule set, not a trained machine learning model.
 * To integrate a Python Scikit-learn model later (for example behind a Flask
 * API), replace the body of `assessStressRisk` with a call to that service and
 * keep the `AssessmentInput` / `AssessmentResult` shapes unchanged.
 */

export const LEVELS = ["Low", "Moderate", "High"] as const;
export type Level = (typeof LEVELS)[number];
export type RiskCategory = Level;

export const ASSESSMENT_METHOD = "rule-based-demo" as const;
export const ASSESSMENT_METHOD_LABEL = "Rule-based demonstration assessment";
export const MAX_RISK_SCORE = 12;
/** Score at or above which the category becomes Moderate / High. */
export const MODERATE_THRESHOLD = 4;
export const HIGH_THRESHOLD = 8;

export interface AssessmentInput {
  sleepHours: number;
  dutyHours: number;
  workload: Level;
  fatigue: Level;
  stress: Level;
}

export interface ContributingFactor {
  label: string;
  detail: string;
  points: number;
}

export interface AssessmentResult {
  category: RiskCategory;
  score: number;
  maxScore: number;
  factors: ContributingFactor[];
  method: typeof ASSESSMENT_METHOD;
}

export function isLevel(value: unknown): value is Level {
  return typeof value === "string" && (LEVELS as readonly string[]).includes(value);
}

/** Data preprocessing step: clamp numbers into their valid range. */
export function preprocess(input: AssessmentInput): AssessmentInput {
  const clamp = (n: number) => Math.min(24, Math.max(0, Number.isFinite(n) ? n : 0));
  return { ...input, sleepHours: clamp(input.sleepHours), dutyHours: clamp(input.dutyHours) };
}

function levelPoints(level: Level): number {
  return level === "High" ? 2 : level === "Moderate" ? 1 : 0;
}

function sleepPoints(hours: number): number {
  if (hours < 5) return 3;
  if (hours < 6) return 2;
  if (hours < 7) return 1;
  return 0;
}

function dutyPoints(hours: number): number {
  if (hours > 14) return 3;
  if (hours > 12) return 2;
  if (hours > 10) return 1;
  return 0;
}

export function classifyScore(score: number): RiskCategory {
  if (score >= HIGH_THRESHOLD) return "High";
  if (score >= MODERATE_THRESHOLD) return "Moderate";
  return "Low";
}

export function assessStressRisk(raw: AssessmentInput): AssessmentResult {
  const input = preprocess(raw);
  const factors: ContributingFactor[] = [];

  const sleep = sleepPoints(input.sleepHours);
  if (sleep > 0) {
    factors.push({
      label: "Short sleep duration",
      detail: `${input.sleepHours} hours of sleep is below the 7 hours used as the healthy reference.`,
      points: sleep,
    });
  }

  const duty = dutyPoints(input.dutyHours);
  if (duty > 0) {
    factors.push({
      label: "Long duty hours",
      detail: `${input.dutyHours} duty hours per day is above the 10 hours used as the reference.`,
      points: duty,
    });
  }

  const rated: Array<[string, Level]> = [
    ["Workload level", input.workload],
    ["Fatigue level", input.fatigue],
    ["Self-reported stress", input.stress],
  ];
  for (const [label, level] of rated) {
    const points = levelPoints(level);
    if (points > 0) {
      factors.push({ label, detail: `Reported as ${level.toLowerCase()}.`, points });
    }
  }

  const score = factors.reduce((sum, factor) => sum + factor.points, 0);
  return {
    category: classifyScore(score),
    score,
    maxScore: MAX_RISK_SCORE,
    factors,
    method: ASSESSMENT_METHOD,
  };
}
