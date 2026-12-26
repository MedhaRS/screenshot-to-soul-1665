import { queryOptions } from "@tanstack/react-query";
import type { RecordsFilter } from "./schemas";
import { fetchAssessment, fetchDashboard, fetchRecords } from "./welfare.functions";

export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: () => fetchDashboard(),
});

export const recordsQuery = (filter: RecordsFilter) =>
  queryOptions({
    queryKey: ["records", filter],
    queryFn: () => fetchRecords({ data: filter }),
  });

export const assessmentQuery = (id: string | null) =>
  queryOptions({
    queryKey: ["assessment", id ?? "latest"],
    queryFn: () => fetchAssessment({ data: { id } }),
  });
