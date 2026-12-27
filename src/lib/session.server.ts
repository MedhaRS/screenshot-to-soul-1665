import { redirect } from "@tanstack/react-router";
import { getRequestHeader, setResponseHeader, useSession } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { dataClient } from "./data-client.server";
import { DEMO_PASSWORD, DEMO_USERNAME } from "./demo-credentials";
import { missingServerSettings, readSessionSecret } from "./session-secret";

type DemoSession = { version?: string };

// Built per call: environment values are only available during a request.
function sessionConfig(password: string) {
  return {
    password,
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

// Null when the host has no usable SESSION_SECRET; callers then treat the visitor as signed out.
function sessionSecret(): string | null {
  const secret = readSessionSecret(process.env["SESSION_SECRET"]);
  if (!secret) {
    console.error(
      "[session] SESSION_SECRET is missing or shorter than 32 characters. Set it in the host's environment variables and redeploy.",
    );
  }
  return secret;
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
  const secret = sessionSecret();
  if (!secret) return false;
  try {
    const session = await useSession<DemoSession>(sessionConfig(secret));
    return session.data.version === expectedVersion().toString("hex");
  } catch (error) {
    console.error("[session] Could not read the session cookie.", error);
    return false;
  }
}

export async function requireSession(): Promise<void> {
  setResponseHeader("Cache-Control", "no-store");
  if (!(await isSignedIn())) {
    throw redirect({ to: "/" });
  }
}

async function takeAttempt(key: string, limit: number, window: string): Promise<boolean> {
  const { data, error } = await dataClient().rpc("take_sign_in_attempt", {
    _key: key,
    _limit: limit,
    _window: window,
  });
  if (error) console.error("[session] Could not count the sign-in attempt.", error.message);
  return !error && data === true;
}

export type SignInResult = { ok: true } | { ok: false; message: string };

export async function signInWithDemoCredentials(
  username: string,
  password: string,
): Promise<SignInResult> {
  const missing = missingServerSettings(process.env);
  const secret = readSessionSecret(process.env["SESSION_SECRET"]);
  if (missing.length > 0 || !secret) {
    console.error(`[session] Sign-in is not configured. Missing: ${missing.join(", ")}`);
    return {
      ok: false,
      message: `Sign-in is not set up on this deployment. Missing server setting: ${missing.join(", ")}.`,
    };
  }

  const address =
    getRequestHeader("cf-connecting-ip") ??
    getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ??
    "none";
  const addressKey = `shared:demo:${address}`;
  const sharedKey = "shared:demo";
  const tooMany = { ok: false as const, message: "Too many attempts. Please try again later." };

  if (!(await takeAttempt(addressKey, 30, "15 minutes"))) return tooMany;
  if (!(await takeAttempt(sharedKey, 3000, "1 hour"))) return tooMany;

  const expected = expectedVersion();
  if (!timingSafeEqual(credentialKey(username, password), expected)) {
    return { ok: false, message: "Incorrect username or password." };
  }

  await dataClient().from("sign_in_attempts").delete().eq("key", addressKey);
  await dataClient().rpc("return_sign_in_attempt", { _key: sharedKey });

  const session = await useSession<DemoSession>(sessionConfig(secret));
  await session.update({ version: expected.toString("hex") });
  return { ok: true };
}

export async function signOutSession(): Promise<void> {
  const secret = sessionSecret();
  if (!secret) return;
  const session = await useSession<DemoSession>(sessionConfig(secret));
  await session.clear();
}
