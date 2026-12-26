import { AlertTriangle, CalendarDays, CheckCircle2 } from "lucide-react";
import {
  ASSESSMENT_METHOD_LABEL,
  HIGH_THRESHOLD,
  MODERATE_THRESHOLD,
  assessStressRisk,
} from "@/lib/assessment";
import { RECOMMENDATIONS } from "@/lib/recommendations";
import type { PersonnelRecord } from "@/lib/welfare.server";
import { cn } from "@/lib/utils";
import { LevelBadge, LocalDate, Panel, RISK_STYLES } from "@/components/risk";

export function AssessmentView({ record }: { record: PersonnelRecord }) {
  const assessment = assessStressRisk(record);
  const styles = RISK_STYLES[assessment.category];
  const advice = RECOMMENDATIONS[assessment.category];
  const percent = Math.round((assessment.score / assessment.maxScore) * 100);
  const inputs: Array<[string, React.ReactNode]> = [
    ["Sleep duration", `${record.sleepHours} hours`],
    ["Duty hours per day", `${record.dutyHours} hours`],
    ["Workload level", <LevelBadge key="w" level={record.workload} />],
    ["Fatigue level", <LevelBadge key="f" level={record.fatigue} />],
    ["Self-reported stress", <LevelBadge key="s" level={record.stress} />],
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className={cn("lg:col-span-2", styles.soft)}>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {ASSESSMENT_METHOD_LABEL}
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Risk category · {record.personnelId}</p>
            <p
              data-testid="risk-category"
              className={cn("font-display text-4xl font-bold", styles.text)}
            >
              {assessment.category} Risk
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Demonstration score</p>
            <p className="font-display text-2xl font-bold text-foreground">
              {assessment.score}
              <span className="text-base font-medium text-muted-foreground">
                {" "}
                / {assessment.maxScore}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5" aria-label={`Risk indicator: ${assessment.category}`} role="img">
          <div className="relative h-3 overflow-hidden rounded-full bg-card">
            <div className="absolute inset-0 flex">
              <div
                className="h-full bg-risk-low/25"
                style={{ width: `${(MODERATE_THRESHOLD / assessment.maxScore) * 100}%` }}
              />
              <div
                className="h-full bg-risk-moderate/25"
                style={{
                  width: `${((HIGH_THRESHOLD - MODERATE_THRESHOLD) / assessment.maxScore) * 100}%`,
                }}
              />
              <div className="h-full flex-1 bg-risk-high/25" />
            </div>
            <div
              className={cn("absolute inset-y-0 left-0 rounded-full", styles.bar)}
              style={{ width: `${Math.max(percent, 4)}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
            <span>Low</span>
            <span>Moderate</span>
            <span>High</span>
          </div>
        </div>

        <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          Assessment date: <LocalDate iso={record.createdAt} />
        </p>
      </Panel>

      <Panel>
        <h2 className="text-base font-semibold">Submitted data</h2>
        <dl className="mt-3 divide-y divide-border text-sm">
          {inputs.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel className="lg:col-span-2">
        <h2 className="text-base font-semibold">Factors contributing to the assessment</h2>
        {assessment.factors.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No elevated factors were found. All indicators are within the reference range.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {assessment.factors.map((factor) => (
              <li
                key={factor.label}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{factor.label}</p>
                  <p className="text-sm text-muted-foreground">{factor.detail}</p>
                </div>
                <span className="shrink-0 rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold text-foreground">
                  +{factor.points}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <h2 className="text-base font-semibold">Wellness recommendations</h2>
        <p className="mt-1 text-sm text-muted-foreground">{advice.summary}</p>
        <ul className="mt-3 space-y-2">
          {advice.items.map((item) => (
            <li key={item} className="flex gap-2 text-sm text-foreground">
              <CheckCircle2 className={cn("mt-0.5 h-4 w-4 shrink-0", styles.text)} />
              {item}
            </li>
          ))}
        </ul>
        {advice.priorityNotice ? (
          <div
            role="alert"
            className="mt-4 flex gap-2 rounded-xl border border-risk-high/30 bg-risk-high/8 p-3 text-sm font-medium text-risk-high"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {advice.priorityNotice}
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
