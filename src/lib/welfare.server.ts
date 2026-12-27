import { z } from "zod";
import { dataClient } from "./data-client.server";
import { assessStressRisk, isLevel, type Level, type RiskCategory } from "./assessment";
import type { RecordInput, RecordsFilter } from "./schemas";

export interface PersonnelRecord {
  id: string;
  personnelId: string;
  sleepHours: number;
  dutyHours: number;
  workload: Level;
  fatigue: Level;
  stress: Level;
  riskCategory: RiskCategory;
  riskScore: number;
  createdAt: string;
}

export const RECORDS_PAGE_SIZE = 10;

const COLUMNS =
  "id, personnel_id, sleep_hours, duty_hours, workload, fatigue, stress, risk_category, risk_score, created_at";

interface Row {
  id: string;
  personnel_id: string;
  sleep_hours: number;
  duty_hours: number;
  workload: string;
  fatigue: string;
  stress: string;
  risk_category: string;
  risk_score: number;
  created_at: string;
}

function level(value: string): Level {
  return isLevel(value) ? value : "Low";
}

function toRecord(row: Row): PersonnelRecord {
  return {
    id: row.id,
    personnelId: row.personnel_id,
    sleepHours: Number(row.sleep_hours),
    dutyHours: Number(row.duty_hours),
    workload: level(row.workload),
    fatigue: level(row.fatigue),
    stress: level(row.stress),
    riskCategory: level(row.risk_category),
    riskScore: row.risk_score,
    createdAt: row.created_at,
  };
}

const levelCounts = z.object({ Low: z.number(), Moderate: z.number(), High: z.number() });
const statsSchema = z.object({
  total: z.number(),
  risk: levelCounts,
  workload: levelCounts,
  fatigue: levelCounts,
  sleep: z.object({
    under5: z.number(),
    from5to6: z.number(),
    from6to7: z.number(),
    from7to8: z.number(),
    over8: z.number(),
  }),
});
export type DashboardStats = z.infer<typeof statsSchema>;

export async function loadDashboard(): Promise<{ stats: DashboardStats; recent: PersonnelRecord[] }> {
  const db = dataClient();
  const [statsResult, recentResult] = await Promise.all([
    db.rpc("personnel_dashboard_stats"),
    db
      .from("personnel_records")
      .select(COLUMNS)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(6),
  ]);
  if (statsResult.error) throw new Error("Could not load dashboard statistics.");
  if (recentResult.error) throw new Error("Could not load recent assessments.");
  return {
    stats: statsSchema.parse(statsResult.data),
    recent: recentResult.data.map(toRecord),
  };
}

export async function saveRecord(input: RecordInput): Promise<PersonnelRecord> {
  const db = dataClient();
  // Workflow: input -> preprocessing -> assessment -> classification (all inside assessStressRisk).
  const assessment = assessStressRisk(input);
  const { data, error } = await db
    .from("personnel_records")
    .insert({
      personnel_id: input.personnelId,
      sleep_hours: input.sleepHours,
      duty_hours: input.dutyHours,
      workload: input.workload,
      fatigue: input.fatigue,
      stress: input.stress,
      risk_category: assessment.category,
      risk_score: assessment.score,
      assessment_method: assessment.method,
    })
    .select(COLUMNS)
    .single();
  if (error) throw new Error("Could not save the record.");
  return toRecord(data);
}

export async function listRecords(
  filter: RecordsFilter,
): Promise<{ records: PersonnelRecord[]; total: number; page: number; pageSize: number }> {
  const db = dataClient();
  let query = db.from("personnel_records").select(COLUMNS, { count: "exact" });
  if (filter.q) {
    const escaped = filter.q.replace(/[\\%_]/g, (char) => `\\${char}`);
    query = query.ilike("personnel_id", `%${escaped}%`);
  }
  if (filter.risk !== "All") query = query.eq("risk_category", filter.risk);

  const from = (filter.page - 1) * RECORDS_PAGE_SIZE;
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + RECORDS_PAGE_SIZE - 1);
  // A page past the end is not a failure: show it as empty.
  if (error && error.code !== "PGRST103") throw new Error("Could not load records.");
  return {
    records: (data ?? []).map(toRecord),
    total: count ?? 0,
    page: filter.page,
    pageSize: RECORDS_PAGE_SIZE,
  };
}

export async function findRecord(id: string | null): Promise<PersonnelRecord | null> {
  const db = dataClient();
  let query = db.from("personnel_records").select(COLUMNS);
  query = id
    ? query.eq("id", id)
    : query.order("created_at", { ascending: false }).order("id").limit(1);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error("Could not load the record.");
  return data ? toRecord(data) : null;
}
