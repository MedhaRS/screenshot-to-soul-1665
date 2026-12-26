import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { DemoMethodNotice, PageHeader, Panel } from "@/components/risk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LEVELS, type Level } from "@/lib/assessment";
import { recordInputSchema } from "@/lib/schemas";
import { submitRecord } from "@/lib/welfare.functions";

export const Route = createFileRoute("/_authenticated/data-input")({
  head: () => ({
    meta: [
      { title: "Personnel Data Input · Personnel Welfare Monitoring" },
      { name: "description", content: "Enter fictional personnel data for a stress risk assessment." },
      { property: "og:title", content: "Personnel Data Input · Personnel Welfare Monitoring" },
      { property: "og:description", content: "Enter fictional personnel data for assessment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DataInput,
});

type LevelField = "workload" | "fatigue" | "stress";
type FieldName = "personnelId" | "sleepHours" | "dutyHours" | LevelField;

const emptyForm = {
  personnelId: "",
  sleepHours: "",
  dutyHours: "",
  workload: "" as Level | "",
  fatigue: "" as Level | "",
  stress: "" as Level | "",
};

function LevelPicker({
  name,
  legend,
  value,
  error,
  onChange,
}: {
  name: LevelField;
  legend: string;
  value: Level | "";
  error: string | undefined;
  onChange: (value: Level) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-foreground">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {LEVELS.map((level) => (
          <label
            key={level}
            className="flex cursor-pointer items-center justify-center rounded-lg border border-input bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/40"
          >
            <input
              type="radio"
              name={name}
              value={level}
              checked={value === level}
              onChange={() => onChange(level)}
              className="sr-only"
            />
            {level}
          </label>
        ))}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </fieldset>
  );
}

function DataInput() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const submitFn = useServerFn(submitRecord);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  const save = useMutation({
    mutationFn: submitFn,
    onSuccess: async (record) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["records"] }),
        queryClient.invalidateQueries({ queryKey: ["assessment"] }),
      ]);
      toast.success("Record saved", {
        description: `${record.personnelId} was assessed as ${record.riskCategory} risk.`,
      });
      await navigate({ to: "/assessment", search: { id: record.id } });
    },
    onError: () => toast.error("The record could not be saved. Please try again."),
  });

  function setField<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function clear() {
    setForm(emptyForm);
    setErrors({});
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = recordInputSchema.safeParse({
      personnelId: form.personnelId,
      sleepHours: form.sleepHours.trim() === "" ? undefined : Number(form.sleepHours),
      dutyHours: form.dutyHours.trim() === "" ? undefined : Number(form.dutyHours),
      workload: form.workload || undefined,
      fatigue: form.fatigue || undefined,
      stress: form.stress || undefined,
    });
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FieldName | undefined;
        if (field && !next[field]) next[field] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    save.mutate({ data: parsed.data });
  }

  return (
    <>
      <PageHeader
        title="Personnel Data Input"
        description="Enter fictional personnel data. Submitting saves the record and runs the demonstration assessment."
      />
      <DemoMethodNotice />
      <Panel>
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="personnelId">Personnel ID</Label>
              <Input
                id="personnelId"
                placeholder="e.g. AR-1042"
                maxLength={11}
                value={form.personnelId}
                onChange={(event) => setField("personnelId", event.target.value)}
                aria-invalid={Boolean(errors.personnelId)}
              />
              {errors.personnelId ? (
                <p className="text-sm text-destructive">{errors.personnelId}</p>
              ) : (
                <p className="text-xs text-muted-foreground">Fictional IDs only.</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sleepHours">Sleep Duration (hours)</Label>
              <Input
                id="sleepHours"
                type="number"
                inputMode="decimal"
                min={0}
                max={24}
                step={0.5}
                placeholder="e.g. 6.5"
                value={form.sleepHours}
                onChange={(event) => setField("sleepHours", event.target.value)}
                aria-invalid={Boolean(errors.sleepHours)}
              />
              {errors.sleepHours ? (
                <p className="text-sm text-destructive">{errors.sleepHours}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dutyHours">Duty Hours per Day</Label>
              <Input
                id="dutyHours"
                type="number"
                inputMode="decimal"
                min={0}
                max={24}
                step={0.5}
                placeholder="e.g. 10"
                value={form.dutyHours}
                onChange={(event) => setField("dutyHours", event.target.value)}
                aria-invalid={Boolean(errors.dutyHours)}
              />
              {errors.dutyHours ? (
                <p className="text-sm text-destructive">{errors.dutyHours}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <LevelPicker
              name="workload"
              legend="Workload Level"
              value={form.workload}
              error={errors.workload}
              onChange={(value) => setField("workload", value)}
            />
            <LevelPicker
              name="fatigue"
              legend="Fatigue Level"
              value={form.fatigue}
              error={errors.fatigue}
              onChange={(value) => setField("fatigue", value)}
            />
            <LevelPicker
              name="stress"
              legend="Self-Reported Stress Level"
              value={form.stress}
              error={errors.stress}
              onChange={(value) => setField("stress", value)}
            />
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border pt-5">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Submitting…" : "Submit"}
            </Button>
            <Button type="button" variant="outline" onClick={clear} disabled={save.isPending}>
              Clear
            </Button>
          </div>
        </form>
      </Panel>
    </>
  );
}
