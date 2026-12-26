import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { KeyRound, Lock, User } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_PASSWORD, DEMO_USERNAME } from "@/lib/demo-credentials";
import { getAuthState, signIn } from "@/lib/welfare.functions";

const TITLE = "AI-Based Predictive Personnel Stress and Welfare Monitoring System for Uniformed Forces";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const { signedIn } = await getAuthState();
    if (signedIn) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Sign in · Personnel Stress and Welfare Monitoring System" },
      {
        name: "description",
        content:
          "Sign in to the academic prototype for monitoring stress risk and welfare of uniformed personnel.",
      },
      { property: "og:title", content: "Personnel Stress and Welfare Monitoring System" },
      {
        property: "og:description",
        content: "Academic prototype with a rule-based demonstration stress risk assessment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const signInFn = useServerFn(signIn);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = useMutation({
    mutationFn: signInFn,
    onSuccess: async (result) => {
      if (result.ok) await navigate({ to: "/dashboard" });
      else setError(result.message);
    },
    onError: () => setError("Sign-in is unavailable right now. Please try again."),
  });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Enter both the username and the password.");
      return;
    }
    login.mutate({ data: { username, password } });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="flex flex-col justify-between gap-10 bg-navy px-8 py-10 text-primary-foreground lg:px-14 lg:py-14">
        <div className="flex items-center gap-3">
          <BrandLogo className="h-12 w-12" />
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-teal">
            Personnel Welfare
          </p>
        </div>
        <div>
          <h1 className="max-w-xl text-3xl font-bold leading-tight lg:text-4xl">{TITLE}</h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/75">
            A first-year engineering academic project prototype. It records fictional personnel
            data, runs a rule-based demonstration assessment and shows wellness recommendations.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">
          Fictional demonstration data only · Not a medical diagnostic tool
        </p>
      </aside>

      <main className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold text-foreground">Sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Use the demonstration credentials to open the dashboard.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="username"
                  autoComplete="username"
                  className="pl-9"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  className="pl-9"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
            </div>
            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? "Signing in…" : "Login"}
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-border bg-muted/60 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <KeyRound className="h-4 w-4 text-primary" />
              Demonstration credentials
            </p>
            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Username</dt>
              <dd className="font-mono text-foreground">{DEMO_USERNAME}</dd>
              <dt className="text-muted-foreground">Password</dt>
              <dd className="font-mono text-foreground">{DEMO_PASSWORD}</dd>
            </dl>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setUsername(DEMO_USERNAME);
                setPassword(DEMO_PASSWORD);
                setError("");
              }}
            >
              Fill in demo credentials
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
