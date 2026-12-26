import { createServerFn } from "@tanstack/react-start";
import {
  assessmentLookupSchema,
  recordInputSchema,
  recordsFilterSchema,
  signInSchema,
} from "./schemas";
import {
  isSignedIn,
  requireSession,
  signInWithDemoCredentials,
  signOutSession,
} from "./session.server";
import { findRecord, listRecords, loadDashboard, saveRecord } from "./welfare.server";

export const getAuthState = createServerFn({ method: "GET" }).handler(async () => ({
  signedIn: await isSignedIn(),
}));

export const signIn = createServerFn({ method: "POST" })
  .inputValidator((data) => signInSchema.parse(data))
  .handler(async ({ data }) => signInWithDemoCredentials(data.username, data.password));

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  await signOutSession();
  return { ok: true as const };
});

export const fetchDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await requireSession();
  return loadDashboard();
});

export const submitRecord = createServerFn({ method: "POST" })
  .inputValidator((data) => recordInputSchema.parse(data))
  .handler(async ({ data }) => {
    await requireSession();
    return saveRecord(data);
  });

export const fetchRecords = createServerFn({ method: "GET" })
  .inputValidator((data) => recordsFilterSchema.parse(data))
  .handler(async ({ data }) => {
    await requireSession();
    return listRecords(data);
  });

export const fetchAssessment = createServerFn({ method: "GET" })
  .inputValidator((data) => assessmentLookupSchema.parse(data))
  .handler(async ({ data }) => {
    await requireSession();
    return findRecord(data.id);
  });
