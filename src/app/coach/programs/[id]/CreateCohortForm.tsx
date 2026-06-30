"use client";

import { FormEvent, useState } from "react";
import { createCohortAction, type CreateCohortState } from "./cohorts/actions";
import { InlineError } from "@/components/ui/InlineError";
import { Button, Field, TextInput } from "@/components/ui/design-system";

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
    <form onSubmit={handleSubmit} className="space-y-4">
      {state?.error && <InlineError message={state.error} />}
      <input type="hidden" name="programId" value={programId} />

      <Field label="Start date" htmlFor="startDate">
        <TextInput id="startDate" name="startDate" type="date" required />
      </Field>

      <Field label="End date" htmlFor="endDate">
        <TextInput id="endDate" name="endDate" type="date" required />
      </Field>

      <Field label="Max participants" htmlFor="maxParticipants">
        <TextInput
          id="maxParticipants"
          name="maxParticipants"
          type="number"
          min={1}
          max={Math.min(maxCohortSize, 20)}
          defaultValue={Math.min(maxCohortSize, 6)}
          required
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Creating..." : "Create Cohort"}
      </Button>
    </form>
  );
}
