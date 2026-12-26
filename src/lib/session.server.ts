import { redirect } from "@tanstack/react-router";
import { getRequestHeader, setResponseHeader, useSession } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { DEMO_PASSWORD, DEMO_USERNAME } from "./demo-credentials";

type DemoSession = { version?: string };

// Built per call: environment values are only available during a request.
function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "welfare-demo-session",
    maxAge: 60 * 60 * 8,
    // The preview runs inside a frame, which needs these cookie settings.
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "none" as const,
      partitioned: true,
      path: "/",
    },
  };
}

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

function credentialKey(username: string, password: string) {
  return sha256(`${username.trim().toLowerCase()}\n${password}`);
}

// Changing the demo credentials ends every existing session.
function expectedVersion() {
  return credentialKey(DEMO_USERNAME, DEMO_PASSWORD);
}

export async function isSignedIn(): Promise<boolean> {
  const session = await useSession<DemoSession>(sessionConfig());
  return session.data.version === expectedVersion().toString("hex");
}

export async function requireSession(): Promise<void> {
  setResponseHeader("Cache-Control", "no-store");
  if (!(await isSignedIn())) {
    throw redirect({ to: "/" });
  }
}

async function takeAttempt(key: string, limit: number, window: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc("take_sign_in_attempt", {
    _key: key,
    _limit: limit,
    _window: window,
  });
  return !error && data === true;
}

export type SignInResult = { ok: true } | { ok: false; message: string };

export async function signInWithDemoCredentials(
  username: string,
  password: string,
): Promise<SignInResult> {
  const address = getRequestHeader("cf-connecting-ip") ?? "none";
  const addressKey = `shared:demo:${address}`;
  const sharedKey = "shared:demo";
  const tooMany = { ok: false as const, message: "Too many attempts. Please try again later." };

  if (!(await takeAttempt(addressKey, 30, "15 minutes"))) return tooMany;
  if (!(await takeAttempt(sharedKey, 3000, "1 hour"))) return tooMany;

  const expected = expectedVersion();
  if (!timingSafeEqual(credentialKey(username, password), expected)) {
    return { ok: false, message: "Incorrect username or password." };
  }

  await supabaseAdmin.from("sign_in_attempts").delete().eq("key", addressKey);
  await supabaseAdmin.rpc("return_sign_in_attempt", { _key: sharedKey });

  const session = await useSession<DemoSession>(sessionConfig());
  await session.update({ version: expected.toString("hex") });
  return { ok: true };
}

export async function signOutSession(): Promise<void> {
  const session = await useSession<DemoSession>(sessionConfig());
  await session.clear();
}
