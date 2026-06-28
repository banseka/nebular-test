"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createProgramAction } from "@/app/coach/programs/new/actions";
import type { CreateProgramState } from "@/app/coach/programs/new/actions";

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
    outcomes.forEach((o) => formData.append("learningOutcomes", o));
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

  function removeOutcome(i: number) {
    setOutcomes(outcomes.filter((_, idx) => idx !== i));
  }

  function updateOutcome(i: number, value: string) {
    const next = [...outcomes];
    next[i] = value;
    setOutcomes(next);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Create Program</h1>

      {state && "error" in state && <p style={{ color: "red" }}>{state.error}</p>}

      <div>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" type="text" required maxLength={200} />
      </div>

      <div>
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" required maxLength={2000} />
      </div>

      <div>
        <label htmlFor="domain">Domain</label>
        <select id="domain" name="domain" required>
          <option value="">Select a domain</option>
          {DOMAINS.map((d) => <option key={d} value={d}>{d.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="targetAudience">Target Audience</label>
        <input id="targetAudience" name="targetAudience" type="text" required maxLength={500} />
      </div>

      <div>
        <label htmlFor="difficulty">Difficulty</label>
        <select id="difficulty" name="difficulty" required>
          <option value="">Select difficulty</option>
          {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="sessionsCount">Number of Sessions (2-4)</label>
        <input id="sessionsCount" name="sessionsCount" type="number" min={2} max={4} required />
      </div>

      <div>
        <label htmlFor="recommendedCohortSize">Recommended Cohort Size</label>
        <input id="recommendedCohortSize" name="recommendedCohortSize" type="number" min={1} defaultValue={3} />
      </div>

      <div>
        <label htmlFor="maxCohortSize">Max Cohort Size (1-20)</label>
        <input id="maxCohortSize" name="maxCohortSize" type="number" min={1} max={20} required />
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
            />
            {outcomes.length > 1 && (
              <button type="button" onClick={() => removeOutcome(i)}>Remove</button>
            )}
          </div>
        ))}
        <button type="button" onClick={addOutcome}>Add Outcome</button>
      </fieldset>

      <button type="submit" disabled={pending}>
        {pending ? "Creating..." : "Create Program"}
      </button>

      <p><a href="/coach/programs">Back to programs</a></p>
    </form>
  );
}
