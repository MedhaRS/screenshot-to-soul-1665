import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AssessmentView } from "@/components/assessment-view";
import { DemoMethodNotice, Disclaimer, PageHeader, Panel } from "@/components/risk";
import { Button } from "@/components/ui/button";
import { assessmentQuery } from "@/lib/welfare.queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/_authenticated/assessment")({
  validateSearch: (search: Record<string, unknown>): { id?: string } => {
    const id = search["id"];
    return typeof id === "string" && UUID.test(id) ? { id } : {};
  },
  loaderDeps: ({ search }) => ({ id: search.id ?? null }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(assessmentQuery(deps.id)),
  head: () => ({
    meta: [
      { title: "Stress Risk Assessment · Personnel Welfare Monitoring" },
      { name: "description", content: "Rule-based demonstration stress risk assessment result." },
      { property: "og:title", content: "Stress Risk Assessment · Personnel Welfare Monitoring" },
      { property: "og:description", content: "Rule-based demonstration assessment result." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: RouteError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">Record not found.</p>,
  component: AssessmentPage,
});

function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Panel>
      <p className="text-sm text-foreground">The assessment could not be loaded.</p>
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

function AssessmentPage() {
  const { id } = Route.useSearch();
  const { data: record } = useSuspenseQuery(assessmentQuery(id ?? null));

  return (
    <>
      <PageHeader
        title="Stress Risk Assessment"
        description={
          id
            ? "Demonstration assessment for the selected record."
            : "Demonstration assessment for the most recently submitted record."
        }
      >
        <Button asChild variant="outline">
          <Link to="/records">View saved records</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
        <Button asChild>
          <Link to="/data-input">New assessment</Link>
        </Button>
      </PageHeader>
      <DemoMethodNotice />
      {record ? (
        <AssessmentView record={record} />
      ) : (
        <Panel>
          <p className="text-sm text-muted-foreground">
            {id
              ? "This record could not be found."
              : "No assessment yet. Enter personnel data to see a result."}
          </p>
        </Panel>
      )}
      <Disclaimer />
    </>
  );
}
