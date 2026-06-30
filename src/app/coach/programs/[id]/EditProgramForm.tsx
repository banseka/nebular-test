"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateProgramAction,
  publishProgramAction,
  unpublishProgramAction,
  archiveProgramAction,
} from "@/app/coach/programs/[id]/actions";
import type { UpdateProgramState } from "@/app/coach/programs/[id]/actions";
import { InlineError } from "@/components/ui/InlineError";
import { Badge, Button, ButtonLink, Field, Panel, Select, TextArea, TextInput } from "@/components/ui/design-system";

interface ProgramData {
  id: string;
  title: string;
  description: string;
  domain: string;
  targetAudience: string;
  difficulty: string;
  sessionsCount: number;
  recommendedCohortSize: number;
  maxCohortSize: number;
  learningOutcomes: string[];
  status: string;
}

const DOMAINS = [
  "FINANCE", "CONSULTING", "DATA", "PRODUCT",
  "SOFTWARE_ENGINEERING", "MARKETING", "ENTREPRENEURSHIP",
] as const;

const DIFFICULTIES = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export default function EditProgramForm({ program }: { program: ProgramData }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<UpdateProgramState>(null);
  const [pending, setPending] = useState(false);
  const [outcomes, setOutcomes] = useState(program.learningOutcomes);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("programId", program.id);
    outcomes.forEach((o) => formData.append("learningOutcomes", o));
    setPending(true);
    setState(null);

    const result = await updateProgramAction(null, formData);
    if (!result?.ok) {
      setState(result);
      setPending(false);
      return;
    }

    if (result.cohortWarning) {
      setState({ ok: true, cohortWarning: true });
    }
    setPending(false);
    router.refresh();
  }

  async function handlePublish() {
    if (!formRef.current) {
      return;
    }

    const formData = new FormData(formRef.current);
    formData.set("programId", program.id);
    formData.set("status", "PUBLISHED");
    outcomes.forEach((o) => formData.append("learningOutcomes", o));
    setPending(true);
    setState(null);

    const result = await updateProgramAction(null, formData);
    if (!result?.ok) {
      setState(result);
      setPending(false);
      return;
    }

    setPending(false);
    router.refresh();
  }

  async function handleUnpublish() {
    const formData = new FormData();
    formData.set("programId", program.id);
    setPending(true);
    setState(null);

    const result = await unpublishProgramAction(null, formData);
    if (!result?.ok) {
      setState(result);
      setPending(false);
      return;
    }

    setPending(false);
    router.refresh();
  }

  async function handleArchive() {
    const formData = new FormData();
    formData.set("programId", program.id);
    setPending(true);
    setState(null);

    const result = await archiveProgramAction(null, formData);
    if (!result?.ok) {
      setState(result);
      setPending(false);
      return;
    }

    setPending(false);
    router.refresh();
  }

  function addOutcome() {
    setOutcomes([...outcomes, ""]);
  }

  function removeOutcome(i: number) {
    setOutcomes(outcomes.filter((_, idx) => idx !== i));
  }

  function updateOutcome(i: number, value: string) {
    const next = [...outcomes];
    next[i] = value;
    setOutcomes(next);
  }

  return (
    <Panel>
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="section-title">Edit Program</h2>
          <p className="mt-2 text-sm text-graphite">Status: <Badge tone={program.status === "PUBLISHED" ? "success" : "muted"}>{program.status}</Badge></p>
        </div>
        <ButtonLink href="/coach/programs" variant="secondary">Back to programs</ButtonLink>
      </div>

      {state && "cohortWarning" in state && state.cohortWarning && (
        <p className="mb-4 rounded-md border border-accent/40 bg-accent/15 p-3 text-sm font-semibold text-ink">
          Warning: Changing sessionsCount will not affect existing cohorts. Only new cohorts will use the new count.
        </p>
      )}

      {state && "error" in state && <InlineError message={state.error} />}

      <form ref={formRef} onSubmit={handleSave} className="space-y-5">
        <Field label="Title" htmlFor="title">
          <TextInput id="title" name="title" type="text" defaultValue={program.title} required maxLength={200} />
        </Field>

        <Field label="Description" htmlFor="description">
          <TextArea id="description" name="description" defaultValue={program.description} required maxLength={2000} />
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
        <Field label="Domain" htmlFor="domain">
          <Select id="domain" name="domain" defaultValue={program.domain} required>
            {DOMAINS.map((d) => <option key={d} value={d}>{d.replace(/_/g, " ")}</option>)}
          </Select>
        </Field>

        <Field label="Difficulty" htmlFor="difficulty">
          <Select id="difficulty" name="difficulty" defaultValue={program.difficulty} required>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </Select>
        </Field>
        </div>

        <Field label="Target audience" htmlFor="targetAudience">
          <TextInput id="targetAudience" name="targetAudience" type="text" defaultValue={program.targetAudience} required maxLength={500} />
        </Field>

        <div className="grid gap-4 md:grid-cols-3">
        <Field label="Sessions" htmlFor="sessionsCount">
          <TextInput id="sessionsCount" name="sessionsCount" type="number" defaultValue={program.sessionsCount} min={2} max={4} required />
        </Field>

        <Field label="Recommended size" htmlFor="recommendedCohortSize">
          <TextInput id="recommendedCohortSize" name="recommendedCohortSize" type="number" defaultValue={program.recommendedCohortSize} min={1} />
        </Field>

        <Field label="Max size" htmlFor="maxCohortSize">
          <TextInput id="maxCohortSize" name="maxCohortSize" type="number" defaultValue={program.maxCohortSize} min={1} max={20} required />
        </Field>
        </div>

        <fieldset className="rounded-lg border border-graphite/20 p-4">
          <legend className="px-2 font-semibold text-ink">Learning Outcomes</legend>
          <div className="space-y-3">
          {outcomes.map((o, i) => (
            <div key={i} className="flex gap-2">
              <TextInput
                type="text"
                value={o}
                onChange={(e) => updateOutcome(i, e.target.value)}
                placeholder={`Outcome ${i + 1}`}
                required
              />
              {outcomes.length > 1 && (
                <Button type="button" variant="secondary" onClick={() => removeOutcome(i)}>Remove</Button>
              )}
            </div>
          ))}
          </div>
          <Button type="button" variant="secondary" className="mt-3" onClick={addOutcome}>Add Outcome</Button>
        </fieldset>

        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Changes"}
        </Button>
      </form>

      <div className="mt-5 flex flex-wrap gap-3">
        {program.status === "DRAFT" && (
          <Button type="button" disabled={pending} onClick={handlePublish}>
            Publish Program
          </Button>
        )}
        {program.status === "PUBLISHED" && (
          <>
            <Button type="button" variant="secondary" disabled={pending} onClick={handleUnpublish}>
              Unpublish (Return to Draft)
            </Button>
            <Button type="button" variant="danger" disabled={pending} onClick={handleArchive}>
              Archive Program
            </Button>
          </>
        )}
      </div>
    </Panel>
  );
}
