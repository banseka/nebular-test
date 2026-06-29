"use client";

import { FormEvent, useState } from "react";
import { createCohortAction, type CreateCohortState } from "./cohorts/actions";

export default function CreateCohortForm({
  programId,
  maxCohortSize,
}: {
  programId: string;
  maxCohortSize: number;
}) {
  const [state, setState] = useState<CreateCohortState>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setState(null);

    const formData = new FormData(event.currentTarget);
    formData.set("programId", programId);
    const result = await createCohortAction(null, formData);
    setState(result);
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      {state?.error && <p style={{ color: "red" }}>{state.error}</p>}
      <input type="hidden" name="programId" value={programId} />

      <div>
        <label htmlFor="startDate">Start date</label>
        <input id="startDate" name="startDate" type="date" required />
      </div>

      <div>
        <label htmlFor="endDate">End date</label>
        <input id="endDate" name="endDate" type="date" required />
      </div>

      <div>
        <label htmlFor="maxParticipants">Max participants</label>
        <input
          id="maxParticipants"
          name="maxParticipants"
          type="number"
          min={1}
          max={Math.min(maxCohortSize, 20)}
          defaultValue={Math.min(maxCohortSize, 6)}
          required
        />
      </div>

      <button type="submit" disabled={pending}>
        {pending ? "Creating..." : "Create Cohort"}
      </button>
    </form>
  );
}
