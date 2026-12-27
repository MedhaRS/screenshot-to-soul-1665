import { describe, expect, it } from "vitest";
import { missingServerSettings, readSessionSecret } from "@/lib/session-secret";

const LONG = "a".repeat(32);

describe("session secret", () => {
  it("treats a missing, empty or short secret as not configured", () => {
    expect(readSessionSecret(undefined)).toBeNull();
    expect(readSessionSecret("")).toBeNull();
    expect(readSessionSecret("   ")).toBeNull();
    expect(readSessionSecret("a".repeat(31))).toBeNull();
  });

  it("accepts a secret of 32 characters or more", () => {
    expect(readSessionSecret(LONG)).toBe(LONG);
  });

  it("names every server setting that is missing", () => {
    expect(missingServerSettings({})).toEqual([
      "SESSION_SECRET",
      "SUPABASE_URL",
      "SUPABASE_SERVICE_ROLE_KEY",
    ]);
    expect(
      missingServerSettings({
        SESSION_SECRET: LONG,
        SUPABASE_URL: "https://example.test",
        SUPABASE_SERVICE_ROLE_KEY: "key",
      }),
    ).toEqual([]);
  });
});
