"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createProgramAction } from "@/app/coach/programs/new/actions";
import type { CreateProgramState } from "@/app/coach/programs/new/actions";
import { InlineError } from "@/components/ui/InlineError";
import { Button, ButtonLink, Field, PageHeader, Panel, Select, TextArea, TextInput } from "@/components/ui/design-system";

const DOMAINS = [
  "FINANCE", "CONSULTING", "DATA", "PRODUCT",
  "SOFTWARE_ENGINEERING", "MARKETING", "ENTREPRENEURSHIP",
] as const;

const DIFFICULTIES = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export default function NewProgramPage() {
  const router = useRouter();
  const [state, setState] = useState<CreateProgramState>(null);
  const [pending, setPending] = useState(false);
  const [outcomes, setOutcomes] = useState([""]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    outcomes.forEach((outcome) => formData.append("learningOutcomes", outcome));
    setPending(true);
    setState(null);

    const result = await createProgramAction(null, formData);
    if (!result?.ok) {
      setState(result);
      setPending(false);
      return;
    }

    router.push("/coach/programs");
  }

  function addOutcome() {
    setOutcomes([...outcomes, ""]);
  }

  function removeOutcome(index: number) {
    setOutcomes(outcomes.filter((_, current) => current !== index));
  }

  function updateOutcome(index: number, value: string) {
    const next = [...outcomes];
    next[index] = value;
    setOutcomes(next);
  }

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Coach Workspace"
        title="Create Program"
        description="Draft a program with clear sizing, outcomes, and session count before opening cohorts."
        action={<ButtonLink href="/coach/programs" variant="secondary">Back to programs</ButtonLink>}
      />

      <Panel>
        <form onSubmit={handleSubmit} className="space-y-5">
          {state && "error" in state && <InlineError message={state.error} />}

          <Field label="Title" htmlFor="title">
            <TextInput id="title" name="title" type="text" required maxLength={200} />
          </Field>

          <Field label="Description" htmlFor="description">
            <TextArea id="description" name="description" required maxLength={2000} />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Domain" htmlFor="domain">
              <Select id="domain" name="domain" required>
                <option value="">Select a domain</option>
                {DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>{domain.replace(/_/g, " ")}</option>
                ))}
              </Select>
            </Field>

            <Field label="Difficulty" htmlFor="difficulty">
              <Select id="difficulty" name="difficulty" required>
                <option value="">Select difficulty</option>
                {DIFFICULTIES.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>{difficulty}</option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Target audience" htmlFor="targetAudience">
            <TextInput id="targetAudience" name="targetAudience" type="text" required maxLength={500} />
          </Field>

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Sessions" htmlFor="sessionsCount">
              <TextInput id="sessionsCount" name="sessionsCount" type="number" min={2} max={4} required />
            </Field>
            <Field label="Recommended size" htmlFor="recommendedCohortSize">
              <TextInput id="recommendedCohortSize" name="recommendedCohortSize" type="number" min={1} defaultValue={3} />
            </Field>
            <Field label="Max size" htmlFor="maxCohortSize">
              <TextInput id="maxCohortSize" name="maxCohortSize" type="number" min={1} max={20} required />
            </Field>
          </div>

          <fieldset className="rounded-lg border border-graphite/20 p-4">
            <legend className="px-2 font-semibold text-ink">Learning Outcomes</legend>
            <div className="space-y-3">
              {outcomes.map((outcome, index) => (
                <div key={index} className="flex gap-2">
                  <TextInput
                    type="text"
                    value={outcome}
                    onChange={(event) => updateOutcome(index, event.target.value)}
                    placeholder={`Outcome ${index + 1}`}
                    required
                  />
                  {outcomes.length > 1 && (
                    <Button type="button" variant="secondary" onClick={() => removeOutcome(index)}>
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button type="button" variant="secondary" className="mt-3" onClick={addOutcome}>
              Add Outcome
            </Button>
          </fieldset>

          <Button type="submit" disabled={pending}>
            {pending ? "Creating..." : "Create Program"}
          </Button>
        </form>
      </Panel>
    </main>
  );
}
