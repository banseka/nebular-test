"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { updateCohortStatusAction, type UpdateCohortStatusState } from "@/app/coach/cohorts/[id]/actions";
import { autoScheduleAction, updateSessionsAction, type UpdateSessionsState } from "./actions";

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
    <div>
      <h1>Edit Cohort</h1>
      <p>
        <a href={`/coach/programs/${cohort.program.id}`}>{cohort.program.title}</a>
      </p>
      <p>
        {cohort.startDate.toLocaleDateString()} to {cohort.endDate.toLocaleDateString()} &mdash; max {cohort.maxParticipants}
      </p>
      <p>Status: <strong>{cohort.status}</strong></p>

      {statusState?.ok && <p style={{ color: "green" }}>Cohort status updated.</p>}
      {statusState && "error" in statusState && <p style={{ color: "red" }}>{statusState.error}</p>}

      <div>
        <button type="button" disabled={pending || cohort.status === "OPEN"} onClick={() => updateStatus("OPEN")}>
          Open
        </button>
        <button type="button" disabled={pending || cohort.status === "CLOSED"} onClick={() => updateStatus("CLOSED")}>
          Close
        </button>
      </div>

      <form onSubmit={saveSessions}>
        {sessionState?.ok && <p style={{ color: "green" }}>Sessions saved.</p>}
        {sessionState && "error" in sessionState && <p style={{ color: "red" }}>{sessionState.error}</p>}

        {sessions.map((session, index) => (
          <fieldset key={session.id}>
            <legend>Session {session.order}</legend>

            <div>
              <label htmlFor={`title-${session.id}`}>Title</label>
              <input
                id={`title-${session.id}`}
                type="text"
                value={session.title}
                maxLength={200}
                onChange={(event) => updateSession(index, { title: event.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor={`description-${session.id}`}>Description</label>
              <textarea
                id={`description-${session.id}`}
                value={session.description}
                maxLength={2000}
                onChange={(event) => updateSession(index, { description: event.target.value })}
              />
            </div>

            <div>
              <label htmlFor={`dateTime-${session.id}`}>Date and time</label>
              <input
                id={`dateTime-${session.id}`}
                type="datetime-local"
                value={session.dateTime}
                onChange={(event) => updateSession(index, { dateTime: event.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor={`duration-${session.id}`}>Duration minutes</label>
              <input
                id={`duration-${session.id}`}
                type="number"
                min={1}
                max={480}
                value={session.durationMinutes}
                onChange={(event) => updateSession(index, { durationMinutes: Number(event.target.value) })}
                required
              />
            </div>

            <div>
              <label htmlFor={`order-${session.id}`}>Order</label>
              <input
                id={`order-${session.id}`}
                type="number"
                min={1}
                max={sessions.length}
                value={session.order}
                onChange={(event) => updateSession(index, { order: Number(event.target.value) })}
                required
              />
            </div>
          </fieldset>
        ))}

        <button type="button" disabled={pending} onClick={applyAutoSchedule}>
          Auto-schedule
        </button>
        <button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Sessions"}
        </button>
      </form>
    </div>
  );
}

function toDateTimeLocal(date: Date) {
  return date.toISOString().slice(0, 16);
}
