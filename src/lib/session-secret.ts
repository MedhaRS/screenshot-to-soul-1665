// The cookie encryption refuses a missing or short key with "Empty password",
// which used to crash every page on a host where SESSION_SECRET was not set.
export const SESSION_SECRET_MIN_LENGTH = 32;

export function readSessionSecret(value: string | undefined): string | null {
  const secret = value?.trim() ?? "";
  return secret.length >= SESSION_SECRET_MIN_LENGTH ? secret : null;
}

export function missingServerSettings(env: Record<string, string | undefined>): string[] {
  const missing: string[] = [];
  if (!readSessionSecret(env["SESSION_SECRET"])) missing.push("SESSION_SECRET");
  if (!env["SUPABASE_URL"]) missing.push("SUPABASE_URL");
  if (!env["SUPABASE_SERVICE_ROLE_KEY"]) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  return missing;
}
