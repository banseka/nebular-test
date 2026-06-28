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
    <div>
      <h1>Edit Program</h1>
      <p>Status: <strong>{program.status}</strong></p>

      {state && "cohortWarning" in state && state.cohortWarning && (
        <p style={{ color: "orange" }}>
          Warning: Changing sessionsCount will not affect existing cohorts. Only new cohorts will use the new count.
        </p>
      )}

      {state && "error" in state && <p style={{ color: "red" }}>{state.error}</p>}

      <form ref={formRef} onSubmit={handleSave}>
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" defaultValue={program.title} required maxLength={200} />
        </div>

        <div>
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" defaultValue={program.description} required maxLength={2000} />
        </div>

        <div>
          <label htmlFor="domain">Domain</label>
          <select id="domain" name="domain" defaultValue={program.domain} required>
            {DOMAINS.map((d) => <option key={d} value={d}>{d.replace(/_/g, " ")}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="targetAudience">Target Audience</label>
          <input id="targetAudience" name="targetAudience" type="text" defaultValue={program.targetAudience} required maxLength={500} />
        </div>

        <div>
          <label htmlFor="difficulty">Difficulty</label>
          <select id="difficulty" name="difficulty" defaultValue={program.difficulty} required>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="sessionsCount">Number of Sessions (2-4)</label>
          <input id="sessionsCount" name="sessionsCount" type="number" defaultValue={program.sessionsCount} min={2} max={4} required />
        </div>

        <div>
          <label htmlFor="recommendedCohortSize">Recommended Cohort Size</label>
          <input id="recommendedCohortSize" name="recommendedCohortSize" type="number" defaultValue={program.recommendedCohortSize} min={1} />
        </div>

        <div>
          <label htmlFor="maxCohortSize">Max Cohort Size (1-20)</label>
          <input id="maxCohortSize" name="maxCohortSize" type="number" defaultValue={program.maxCohortSize} min={1} max={20} required />
        </div>

        <fieldset>
          <legend>Learning Outcomes</legend>
          {outcomes.map((o, i) => (
            <div key={i}>
              <input
                type="text"
                value={o}
                onChange={(e) => updateOutcome(i, e.target.value)}
                placeholder={`Outcome ${i + 1}`}
                required
              />
              {outcomes.length > 1 && (
                <button type="button" onClick={() => removeOutcome(i)}>Remove</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addOutcome}>Add Outcome</button>
        </fieldset>

        <button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <div style={{ marginTop: "1rem" }}>
        {program.status === "DRAFT" && (
          <button type="button" disabled={pending} onClick={handlePublish}>
            Publish Program
          </button>
        )}
        {program.status === "PUBLISHED" && (
          <>
            <button type="button" disabled={pending} onClick={handleUnpublish}>
              Unpublish (Return to Draft)
            </button>
            <button type="button" disabled={pending} onClick={handleArchive} style={{ marginLeft: "0.5rem" }}>
              Archive Program
            </button>
          </>
        )}
      </div>

      <p><a href="/coach/programs">Back to programs</a></p>
    </div>
  );
}
