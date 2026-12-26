import { z } from "zod";
import { LEVELS } from "./assessment";

export const PERSONNEL_ID_PATTERN = /^[A-Z]{2,4}-\d{3,6}$/;

const hours = (label: string) =>
  z
    .number({ message: `${label} is required.` })
    .min(0, { message: `${label} cannot be negative.` })
    .max(24, { message: `${label} cannot be more than 24 hours.` });

const level = (label: string) => z.enum(LEVELS, { message: `Select a ${label}.` });

export const recordInputSchema = z.object({
  personnelId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(PERSONNEL_ID_PATTERN, {
      message: "Use a fictional ID such as AR-1042 (2–4 letters, a dash, 3–6 digits).",
    }),
  sleepHours: hours("Sleep duration"),
  dutyHours: hours("Duty hours"),
  workload: level("workload level"),
  fatigue: level("fatigue level"),
  stress: level("stress level"),
});
export type RecordInput = z.infer<typeof recordInputSchema>;

export const signInSchema = z.object({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(200),
});

export const recordsFilterSchema = z.object({
  q: z.string().trim().max(40),
  risk: z.enum(["All", ...LEVELS]),
  page: z.number().int().min(1).max(100000),
});
export type RecordsFilter = z.infer<typeof recordsFilterSchema>;

export const assessmentLookupSchema = z.object({ id: z.uuid().nullable() });
