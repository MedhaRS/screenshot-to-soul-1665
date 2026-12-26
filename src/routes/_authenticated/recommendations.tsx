import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Disclaimer, LevelBadge, PageHeader, Panel, RISK_STYLES } from "@/components/risk";
import { LEVELS } from "@/lib/assessment";
import { RECOMMENDATIONS } from "@/lib/recommendations";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/recommendations")({
  head: () => ({
    meta: [
      { title: "Wellness Recommendations · Personnel Welfare Monitoring" },
      { name: "description", content: "Wellness recommendations for each stress risk category." },
      { property: "og:title", content: "Wellness Recommendations · Personnel Welfare Monitoring" },
      { property: "og:description", content: "Wellness recommendations by risk category." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RecommendationsPage,
});

function RecommendationsPage() {
  return (
    <>
      <PageHeader
        title="Wellness Recommendations"
        description="General welfare guidance shown for each risk category."
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {LEVELS.map((level) => {
          const set = RECOMMENDATIONS[level];
          return (
            <Panel key={level} className="flex flex-col">
              <div className={cn("h-1.5 w-12 rounded-full", RISK_STYLES[level].bar)} />
              <div className="mt-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{set.title}</h2>
                <LevelBadge level={level} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{set.summary}</p>
              <ul className="mt-4 space-y-2.5">
                {set.items.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-foreground">
                    <CheckCircle2 className={cn("mt-0.5 h-4 w-4 shrink-0", RISK_STYLES[level].text)} />
                    {item}
                  </li>
                ))}
              </ul>
              {set.priorityNotice ? (
                <div
                  role="alert"
                  className="mt-4 flex gap-2 rounded-xl border border-risk-high/30 bg-risk-high/8 p-3 text-sm font-medium text-risk-high"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  {set.priorityNotice}
                </div>
              ) : null}
            </Panel>
          );
        })}
      </div>
      <Disclaimer />
    </>
  );
}
