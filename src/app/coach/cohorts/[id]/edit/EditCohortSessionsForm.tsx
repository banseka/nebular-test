"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { updateCohortStatusAction, type UpdateCohortStatusState } from "@/app/coach/cohorts/[id]/actions";
import { autoScheduleAction, updateSessionsAction, type UpdateSessionsState } from "./actions";
import { InlineError } from "@/components/ui/InlineError";
import { Button, Field, Panel, TextArea, TextInput } from "@/components/ui/design-system";

type EditableSession = {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  durationMinutes: number;
  order: number;
};

type CohortData = {
  id: string;
  startDate: Date;
  endDate: Date;
  maxParticipants: number;
  status: string;
  program: { id: string; title: string };
  sessions: Array<{
    id: string;
    title: string;
    description: string;
    dateTime: Date;
    durationMinutes: number;
    order: number;
  }>;
};

export default function EditCohortSessionsForm({ cohort }: { cohort: CohortData }) {
  const router = useRouter();
  const [sessions, setSessions] = useState<EditableSession[]>(
    cohort.sessions.map((session) => ({
      ...session,
      dateTime: toDateTimeLocal(session.dateTime),
    })),
  );
  const [sessionState, setSessionState] = useState<UpdateSessionsState>(null);
  const [statusState, setStatusState] = useState<UpdateCohortStatusState>(null);
  const [pending, setPending] = useState(false);

  function updateSession(index: number, patch: Partial<EditableSession>) {
    setSessions((current) =>
      current.map((session, i) => (i === index ? { ...session, ...patch } : session)),
    );
  }

  async function saveSessions(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setSessionState(null);

    const formData = new FormData();
    formData.set("cohortId", cohort.id);
    formData.set("sessions", JSON.stringify(sessions));
    const result = await updateSessionsAction(null, formData);
    setSessionState(result);
    setPending(false);
    if (result?.ok) {
      router.refresh();
    }
  }

  async function updateStatus(status: "OPEN" | "CLOSED") {
    setPending(true);
    setStatusState(null);
    const formData = new FormData();
    formData.set("cohortId", cohort.id);
    formData.set("status", status);
    const result = await updateCohortStatusAction(null, formData);
    setStatusState(result);
    setPending(false);
    if (result?.ok) {
      router.refresh();
    }
  }

  async function applyAutoSchedule() {
    setPending(true);
    setSessionState(null);
    const result = await autoScheduleAction(cohort.id);
    if (!result.ok) {
      setSessionState(result);
      setPending(false);
      return;
    }

    setSessions((current) =>
      current.map((session) => {
        const proposal = result.proposals.find((p) => p.order === session.order);
        return proposal ? { ...session, dateTime: toDateTimeLocal(new Date(proposal.dateTime)) } : session;
      }),
    );
    setPending(false);
  }

  return (
    <Panel>
      {statusState?.ok && (
        <p className="mb-4 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">
          Cohort status updated.
        </p>
      )}
      {statusState && "error" in statusState && <InlineError message={statusState.error} />}

      <div className="mb-6 flex flex-wrap gap-3">
        <Button type="button" disabled={pending || cohort.status === "OPEN"} onClick={() => updateStatus("OPEN")}>
          Open
        </Button>
        <Button type="button" variant="secondary" disabled={pending || cohort.status === "CLOSED"} onClick={() => updateStatus("CLOSED")}>
          Close
        </Button>
      </div>

      <form onSubmit={saveSessions} className="space-y-5">
        {sessionState?.ok && (
          <p className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">
            Sessions saved.
          </p>
        )}
        {sessionState && "error" in sessionState && <InlineError message={sessionState.error} />}

        {sessions.map((session, index) => (
          <fieldset key={session.id} className="rounded-lg border border-graphite/20 p-4">
            <legend className="px-2 font-mono text-sm font-semibold text-graphite">Session {session.order}</legend>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Title" htmlFor={`title-${session.id}`}>
                <TextInput
                id={`title-${session.id}`}
                type="text"
                value={session.title}
                maxLength={200}
                onChange={(event) => updateSession(index, { title: event.target.value })}
                required
              />
              </Field>

              <Field label="Date and time" htmlFor={`dateTime-${session.id}`}>
                <TextInput
                  id={`dateTime-${session.id}`}
                  type="datetime-local"
                  value={session.dateTime}
                  onChange={(event) => updateSession(index, { dateTime: event.target.value })}
                  required
                />
              </Field>

              <Field label="Description" htmlFor={`description-${session.id}`}>
                <TextArea
                id={`description-${session.id}`}
                value={session.description}
                maxLength={2000}
                onChange={(event) => updateSession(index, { description: event.target.value })}
              />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Duration" htmlFor={`duration-${session.id}`}>
                  <TextInput
                    id={`duration-${session.id}`}
                    type="number"
                    min={1}
                    max={480}
                    value={session.durationMinutes}
                    onChange={(event) => updateSession(index, { durationMinutes: Number(event.target.value) })}
                    required
                  />
                </Field>
                <Field label="Order" htmlFor={`order-${session.id}`}>
                  <TextInput
                    id={`order-${session.id}`}
                    type="number"
                    min={1}
                    max={sessions.length}
                    value={session.order}
                    onChange={(event) => updateSession(index, { order: Number(event.target.value) })}
                    required
                  />
                </Field>
              </div>
            </div>
          </fieldset>
        ))}

        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="secondary" disabled={pending} onClick={applyAutoSchedule}>
          Auto-schedule
          </Button>
          <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Sessions"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

function toDateTimeLocal(date: Date) {
  return date.toISOString().slice(0, 16);
}
