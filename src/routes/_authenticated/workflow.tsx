import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowDown,
  BellRing,
  ClipboardPlus,
  Filter,
  HeartHandshake,
  Layers,
} from "lucide-react";
import { DemoMethodNotice, Disclaimer, PageHeader, Panel } from "@/components/risk";

export const Route = createFileRoute("/_authenticated/workflow")({
  head: () => ({
    meta: [
      { title: "System Workflow · Personnel Welfare Monitoring" },
      { name: "description", content: "How data moves through the welfare monitoring prototype." },
      { property: "og:title", content: "System Workflow · Personnel Welfare Monitoring" },
      { property: "og:description", content: "Architecture of the welfare monitoring prototype." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WorkflowPage,
});

const steps = [
  { icon: ClipboardPlus, title: "Personnel Data Input", text: "Fictional personnel data is entered in the input form." },
  { icon: Filter, title: "Data Preprocessing", text: "Values are validated, trimmed and kept within their allowed ranges." },
  { icon: Activity, title: "Stress Risk Assessment", text: "A rule-based demonstration scores sleep, duty hours, workload, fatigue and stress." },
  { icon: Layers, title: "Risk Classification", text: "The score is classified as Low, Moderate or High risk." },
  { icon: HeartHandshake, title: "Wellness Recommendations", text: "Recommendations matching the risk category are shown." },
  { icon: BellRing, title: "Dashboard and Alerts", text: "Statistics, graphs and High risk alerts update on the dashboard." },
];

const current = ["React (frontend)", "Tailwind CSS (styling)", "Recharts (graphs)", "Cloud database (saved records)"];
const planned = ["Python", "Pandas", "NumPy", "Scikit-learn (trained model)", "Flask (model API)"];
const privacy = [
  "Only fictional demonstration data and fictional personnel IDs are used.",
  "Records can only be viewed after signing in.",
  "Saved records are never exposed publicly; they are read and written on the server.",
];

function WorkflowPage() {
  return (
    <>
      <PageHeader
        title="System Workflow"
        description="How a record moves through the prototype, and what is planned next."
      />
      <div className="grid gap-5 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <h2 className="text-base font-semibold">Architecture</h2>
          <ol className="mt-4">
            {steps.map((step, index) => (
              <li key={step.title}>
                <div className="flex items-start gap-4 rounded-xl border border-border bg-muted/40 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {index + 1}. {step.title}
                    </p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </div>
                </div>
                {index < steps.length - 1 ? (
                  <ArrowDown className="mx-auto my-1.5 h-4 w-4 text-teal" aria-hidden />
                ) : null}
              </li>
            ))}
          </ol>
        </Panel>
        <div className="space-y-5 lg:col-span-2">
          <Panel>
            <h2 className="text-base font-semibold">Technologies in this prototype</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {current.map((item) => (
                <li key={item} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {item}
                </li>
              ))}
            </ul>
            <h2 className="mt-5 text-base font-semibold">Planned for future integration</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {planned.map((item) => (
                <li key={item} className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="text-base font-semibold">Privacy and security</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {privacy.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Panel>
          <DemoMethodNotice />
        </div>
      </div>
      <Disclaimer />
    </>
  );
}
