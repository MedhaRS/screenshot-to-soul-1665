import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { readSessionSecret } from "./session-secret";

// The database only answers requests that carry this key (see public.has_app_access).
// It is derived from SESSION_SECRET, so a host needs no private database key.
export function appAccessKey(secret: string): string {
  return createHash("sha256").update(`data-access:${secret}`, "utf8").digest("hex");
}

// Built per call: environment values are only available during a request.
export function dataClient(): SupabaseClient<Database> {
  const url = process.env["SUPABASE_URL"];
  const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const secret = readSessionSecret(process.env["SESSION_SECRET"]);
  if (!url || !publishableKey || !secret) {
    throw new Error("The database connection is not configured on this deployment.");
  }
  const accessKey = appAccessKey(secret);
  return createClient<Database>(url, publishableKey, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        // Publishable keys are not bearer tokens.
        if (headers.get("Authorization") === `Bearer ${publishableKey}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", publishableKey);
        headers.set("x-app-key", accessKey);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
