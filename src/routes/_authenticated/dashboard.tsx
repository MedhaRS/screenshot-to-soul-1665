import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Activity, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LevelBadge, LocalDate, PageHeader, Panel } from "@/components/risk";
import { Button } from "@/components/ui/button";
import { LEVELS } from "@/lib/assessment";
import { dashboardQuery } from "@/lib/welfare.queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  head: () => ({
    meta: [
      { title: "Dashboard · Personnel Welfare Monitoring" },
      { name: "description", content: "Stress risk statistics and recent personnel assessments." },
      { property: "og:title", content: "Dashboard · Personnel Welfare Monitoring" },
      { property: "og:description", content: "Stress risk statistics and recent assessments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: RouteError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">Page not found.</p>,
  component: Dashboard,
});

function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Panel>
      <p className="text-sm text-foreground">The dashboard could not be loaded.</p>
      <Button
        className="mt-3"
        size="sm"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </Panel>
  );
}

const RISK_COLORS = {
  Low: "var(--risk-low)",
  Moderate: "var(--risk-moderate)",
  High: "var(--risk-high)",
} as const;

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--foreground)",
  fontSize: 12,
};

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  testId,
}: {
  label: string;
  value: number;
  icon: typeof Users;
  tone: string;
  testId: string;
}) {
  return (
    <Panel className="flex items-center gap-4">
      <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", tone)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        <p data-testid={testId} className="font-display text-3xl font-bold text-foreground">
          {value}
        </p>
      </div>
    </Panel>
  );
}

function BarCard({
  title,
  subtitle,
  data,
  color,
}: {
  title: string;
  subtitle: string;
  data: Array<{ name: string; value: number }>;
  color: string;
}) {
  return (
    <Panel>
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-4 h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={tooltipStyle} />
            <Bar dataKey="value" name="Records" fill={color} radius={[8, 8, 0, 0]} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const { stats, recent } = data;
  const riskData = LEVELS.map((level) => ({ name: level, value: stats.risk[level] }));
  const sleepData = [
    { name: "< 5 h", value: stats.sleep.under5 },
    { name: "5–6 h", value: stats.sleep.from5to6 },
    { name: "6–7 h", value: stats.sleep.from6to7 },
    { name: "7–8 h", value: stats.sleep.from7to8 },
    { name: "8 h +", value: stats.sleep.over8 },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Overview of all submitted personnel assessments (fictional demonstration data)."
      >
        <Button asChild>
          <Link to="/data-input">New assessment</Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Personnel Records"
          value={stats.total}
          icon={Users}
          tone="bg-primary/10 text-primary"
          testId="stat-total"
        />
        <StatCard
          label="Low Risk"
          value={stats.risk.Low}
          icon={ShieldCheck}
          tone="bg-risk-low/12 text-risk-low"
          testId="stat-low"
        />
        <StatCard
          label="Moderate Risk"
          value={stats.risk.Moderate}
          icon={Activity}
          tone="bg-risk-moderate/12 text-risk-moderate"
          testId="stat-moderate"
        />
        <StatCard
          label="High Risk"
          value={stats.risk.High}
          icon={ShieldAlert}
          tone="bg-risk-high/10 text-risk-high"
          testId="stat-high"
        />
      </div>

      {stats.risk.High > 0 ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-risk-high/25 bg-risk-high/6 px-5 py-3 text-sm"
        >
          <p className="font-medium text-risk-high">
            Welfare alert: {stats.risk.High} record{stats.risk.High === 1 ? "" : "s"} in the High
            risk category need priority welfare review.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link to="/records" search={{ risk: "High" }}>
              Review High risk records
            </Link>
          </Button>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <h2 className="text-base font-semibold">Stress risk distribution</h2>
          <p className="text-sm text-muted-foreground">Records in each risk category</p>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="var(--card)"
                >
                  {riskData.map((entry) => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm">
            {riskData.map((entry) => (
              <li key={entry.name} className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: RISK_COLORS[entry.name] }}
                />
                {entry.name}: <span className="font-semibold text-foreground">{entry.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <BarCard
          title="Sleep duration analysis"
          subtitle="Records by hours of sleep"
          data={sleepData}
          color="var(--chart-1)"
        />
        <BarCard
          title="Workload distribution"
          subtitle="Records by reported workload level"
          data={LEVELS.map((level) => ({ name: level, value: stats.workload[level] }))}
          color="var(--chart-2)"
        />
        <BarCard
          title="Fatigue level distribution"
          subtitle="Records by reported fatigue level"
          data={LEVELS.map((level) => ({ name: level, value: stats.fatigue[level] }))}
          color="var(--chart-3)"
        />
      </div>

      <Panel>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Recently submitted assessments</h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/records">View all</Link>
          </Button>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No assessments submitted yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Personnel ID</th>
                  <th className="py-2 pr-4 font-medium">Sleep</th>
                  <th className="py-2 pr-4 font-medium">Duty</th>
                  <th className="py-2 pr-4 font-medium">Risk</th>
                  <th className="py-2 pr-4 font-medium">Submitted</th>
                  <th className="py-2 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((record) => (
                  <tr key={record.id}>
                    <td className="py-2.5 pr-4 font-medium text-foreground">{record.personnelId}</td>
                    <td className="py-2.5 pr-4">{record.sleepHours} h</td>
                    <td className="py-2.5 pr-4">{record.dutyHours} h</td>
                    <td className="py-2.5 pr-4">
                      <LevelBadge level={record.riskCategory} />
                    </td>
                    <td className="py-2.5 pr-4 text-muted-foreground">
                      <LocalDate iso={record.createdAt} />
                    </td>
                    <td className="py-2.5 text-right">
                      <Link
                        to="/assessment"
                        search={{ id: record.id }}
                        className="font-medium text-primary hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
