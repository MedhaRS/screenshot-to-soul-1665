import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";
import { LevelBadge, LocalDate, PageHeader, Panel } from "@/components/risk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEVELS, isLevel } from "@/lib/assessment";
import type { RecordsFilter } from "@/lib/schemas";
import { recordsQuery } from "@/lib/welfare.queries";

type RecordsSearch = { q?: string; risk?: string; page?: number };

function toFilter(search: RecordsSearch): RecordsFilter {
  return {
    q: (search.q ?? "").trim().slice(0, 40),
    risk: isLevel(search.risk) ? search.risk : "All",
    page: Math.min(Math.max(Math.trunc(search.page ?? 1), 1), 100000),
  };
}

export const Route = createFileRoute("/_authenticated/records")({
  validateSearch: (search: Record<string, unknown>): RecordsSearch => {
    const result: RecordsSearch = {};
    const q = search["q"];
    const risk = search["risk"];
    const page = Number(search["page"]);
    if (typeof q === "string" && q) result.q = q;
    if (typeof risk === "string" && risk) result.risk = risk;
    if (Number.isFinite(page) && page > 1) result.page = page;
    return result;
  },
  loaderDeps: ({ search }) => toFilter(search),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(recordsQuery(deps)),
  head: () => ({
    meta: [
      { title: "Personnel Records · Personnel Welfare Monitoring" },
      { name: "description", content: "Search, filter and view saved personnel assessments." },
      { property: "og:title", content: "Personnel Records · Personnel Welfare Monitoring" },
      { property: "og:description", content: "Search, filter and view saved assessments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: RouteError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">Page not found.</p>,
  component: RecordsPage,
});

function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Panel>
      <p className="text-sm text-foreground">The records could not be loaded.</p>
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

function RecordsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter = toFilter(search);
  const { data } = useSuspenseQuery(recordsQuery(filter));
  const [query, setQuery] = useState(filter.q);
  const pageCount = Math.max(1, Math.ceil(data.total / data.pageSize));

  function update(next: { q?: string; risk?: string; page?: number }) {
    const merged = { q: filter.q, risk: filter.risk, page: 1, ...next };
    const result: RecordsSearch = {};
    if (merged.q) result.q = merged.q;
    if (merged.risk !== "All") result.risk = merged.risk;
    if (merged.page > 1) result.page = merged.page;
    void navigate({ to: ".", search: result, replace: true });
  }

  return (
    <>
      <PageHeader
        title="Personnel Records"
        description="All saved assessments. Visible only after signing in."
      >
        <Button asChild>
          <Link to="/data-input">New assessment</Link>
        </Button>
      </PageHeader>

      <Panel>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-1.5">
            <label htmlFor="record-search" className="text-sm font-medium text-foreground">
              Search by Personnel ID
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="record-search"
                className="pl-9"
                placeholder="e.g. AR-10"
                value={query}
                maxLength={40}
                onChange={(event) => {
                  setQuery(event.target.value);
                  update({ q: event.target.value.trim() });
                }}
              />
            </div>
          </div>
          <div className="space-y-1.5 sm:w-52">
            <span id="risk-filter-label" className="text-sm font-medium text-foreground">
              Risk category
            </span>
            <Select value={filter.risk} onValueChange={(risk) => update({ risk })}>
              <SelectTrigger aria-labelledby="risk-filter-label">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All categories</SelectItem>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level} risk
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {filter.q || filter.risk !== "All" ? (
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                update({ q: "", risk: "All" });
              }}
            >
              Reset
            </Button>
          ) : null}
        </div>

        <p className="mt-4 text-sm text-muted-foreground" data-testid="record-count">
          {data.total} record{data.total === 1 ? "" : "s"} found
        </p>

        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Personnel ID</th>
                <th className="py-2 pr-4 font-medium">Sleep Duration</th>
                <th className="py-2 pr-4 font-medium">Duty Hours</th>
                <th className="py-2 pr-4 font-medium">Workload</th>
                <th className="py-2 pr-4 font-medium">Fatigue</th>
                <th className="py-2 pr-4 font-medium">Stress Level</th>
                <th className="py-2 pr-4 font-medium">Risk Category</th>
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.records.map((record) => (
                <tr key={record.id}>
                  <td className="py-2.5 pr-4 font-medium text-foreground">{record.personnelId}</td>
                  <td className="py-2.5 pr-4">{record.sleepHours} h</td>
                  <td className="py-2.5 pr-4">{record.dutyHours} h</td>
                  <td className="py-2.5 pr-4">{record.workload}</td>
                  <td className="py-2.5 pr-4">{record.fatigue}</td>
                  <td className="py-2.5 pr-4">{record.stress}</td>
                  <td className="py-2.5 pr-4">
                    <LevelBadge level={record.riskCategory} />
                  </td>
                  <td className="py-2.5 pr-4 text-muted-foreground">
                    <LocalDate iso={record.createdAt} withTime={false} />
                  </td>
                  <td className="py-2.5 text-right">
                    <Link
                      to="/assessment"
                      search={{ id: record.id }}
                      className="font-medium text-primary hover:underline"
                      aria-label={`View record ${record.personnelId}`}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.records.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No records match this search.
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            Page {Math.min(filter.page, pageCount)} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={filter.page <= 1}
              onClick={() => update({ page: filter.page - 1 })}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={filter.page >= pageCount}
              onClick={() => update({ page: filter.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      </Panel>
    </>
  );
}
