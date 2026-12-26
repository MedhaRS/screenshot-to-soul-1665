import { useEffect, useState } from "react";
import { Info, ShieldAlert } from "lucide-react";
import type { Level } from "@/lib/assessment";
import { DISCLAIMER } from "@/lib/recommendations";
import { cn } from "@/lib/utils";

export const RISK_STYLES: Record<Level, { badge: string; text: string; bar: string; soft: string }> = {
  Low: {
    badge: "bg-risk-low/12 text-risk-low border-risk-low/25",
    text: "text-risk-low",
    bar: "bg-risk-low",
    soft: "bg-risk-low/8 border-risk-low/25",
  },
  Moderate: {
    badge: "bg-risk-moderate/12 text-risk-moderate border-risk-moderate/30",
    text: "text-risk-moderate",
    bar: "bg-risk-moderate",
    soft: "bg-risk-moderate/8 border-risk-moderate/30",
  },
  High: {
    badge: "bg-risk-high/10 text-risk-high border-risk-high/25",
    text: "text-risk-high",
    bar: "bg-risk-high",
    soft: "bg-risk-high/6 border-risk-high/25",
  },
};

export function LevelBadge({ level, suffix }: { level: Level; suffix?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        RISK_STYLES[level].badge,
      )}
    >
      {level}
      {suffix ? ` ${suffix}` : ""}
    </span>
  );
}

/** Shows a date in UTC first (same on server and browser), then in the viewer's local time. */
export function LocalDate({ iso, withTime = true }: { iso: string; withTime?: boolean }) {
  const options: Intl.DateTimeFormatOptions = withTime
    ? { dateStyle: "medium", timeStyle: "short" }
    : { dateStyle: "medium" };
  const [text, setText] = useState(() =>
    new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(iso)),
  );
  useEffect(() => {
    setText(new Intl.DateTimeFormat("en-GB", options).format(new Date(iso)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso, withTime]);
  return <time dateTime={iso}>{text}</time>;
}

export function Disclaimer({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-xl border border-border bg-muted/60 p-4 text-sm text-muted-foreground",
        className,
      )}
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p>
        <span className="font-semibold text-foreground">Disclaimer: </span>
        {DISCLAIMER}
      </p>
    </div>
  );
}

export function DemoMethodNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-xl border border-accent-foreground/15 bg-accent p-4 text-sm text-accent-foreground",
        className,
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <span className="font-semibold">Rule-based demonstration assessment. </span>
        The result comes from a simple, transparent points rule set. No trained machine learning
        model is used in this prototype; the assessment step is kept separate so a Python
        Scikit-learn model can be connected later.
      </p>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children ? <div className="flex shrink-0 flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-card", className)}>
      {children}
    </section>
  );
}
