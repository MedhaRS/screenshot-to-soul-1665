import type { RiskCategory } from "./assessment";

export interface RecommendationSet {
  title: string;
  summary: string;
  items: string[];
  priorityNotice?: string;
}

export const RECOMMENDATIONS: Record<RiskCategory, RecommendationSet> = {
  Low: {
    title: "Low risk",
    summary: "Current indicators are within the healthy reference range.",
    items: [
      "Maintain healthy sleep habits.",
      "Continue regular rest periods.",
      "Maintain a balanced routine.",
    ],
  },
  Moderate: {
    title: "Moderate risk",
    summary: "Some indicators are elevated and worth early attention.",
    items: [
      "Encourage adequate rest.",
      "Suggest appropriate workload management.",
      "Recommend regular welfare check-ins.",
    ],
  },
  High: {
    title: "High risk",
    summary: "Several indicators are elevated at the same time.",
    items: [
      "Recommend confidential follow-up with authorized welfare personnel.",
      "Encourage professional support where appropriate.",
    ],
    priorityNotice:
      "Priority welfare notification: this record should be reviewed by authorized welfare personnel as a priority.",
  },
};

export const DISCLAIMER =
  "This application is an academic demonstration prototype. It is not a medical diagnostic tool and does not replace assessment by qualified medical or welfare professionals.";
