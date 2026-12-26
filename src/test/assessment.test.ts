import { describe, expect, it } from "vitest";
import { assessStressRisk, classifyScore } from "@/lib/assessment";
import { RECOMMENDATIONS } from "@/lib/recommendations";

describe("rule-based demonstration assessment", () => {
  it("rates a well-rested person with light duties as Low", () => {
    const result = assessStressRisk({
      sleepHours: 7.5,
      dutyHours: 8,
      workload: "Low",
      fatigue: "Low",
      stress: "Low",
    });
    expect(result.category).toBe("Low");
    expect(result.score).toBe(0);
    expect(result.factors).toHaveLength(0);
  });

  it("rates mixed moderate indicators as Moderate", () => {
    const result = assessStressRisk({
      sleepHours: 5.5,
      dutyHours: 12,
      workload: "Moderate",
      fatigue: "Moderate",
      stress: "Moderate",
    });
    expect(result.score).toBe(6);
    expect(result.category).toBe("Moderate");
  });

  it("rates little sleep, long duty and high ratings as High", () => {
    const result = assessStressRisk({
      sleepHours: 4.5,
      dutyHours: 15,
      workload: "High",
      fatigue: "High",
      stress: "High",
    });
    expect(result.score).toBe(12);
    expect(result.category).toBe("High");
    expect(result.factors.map((factor) => factor.label)).toContain("Short sleep duration");
  });

  it("switches category at the documented score thresholds", () => {
    expect(classifyScore(3)).toBe("Low");
    expect(classifyScore(4)).toBe("Moderate");
    expect(classifyScore(7)).toBe("Moderate");
    expect(classifyScore(8)).toBe("High");
  });

  it("labels itself as a rule-based demonstration, not a trained model", () => {
    const result = assessStressRisk({
      sleepHours: 6,
      dutyHours: 10,
      workload: "Low",
      fatigue: "Low",
      stress: "Low",
    });
    expect(result.method).toBe("rule-based-demo");
  });

  it("only High risk carries a priority welfare notification", () => {
    expect(RECOMMENDATIONS.High.priorityNotice).toBeTruthy();
    expect(RECOMMENDATIONS.Moderate.priorityNotice).toBeUndefined();
    expect(RECOMMENDATIONS.Low.priorityNotice).toBeUndefined();
  });
});
