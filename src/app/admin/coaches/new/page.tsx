"use client";

import { useFormState } from "react-dom";
import { adminCreateCoach } from "@/app/admin/coaches/new/actions";
import { InlineError } from "@/components/ui/InlineError";
import { Button, ButtonLink, Field, PageHeader, Panel, TextInput } from "@/components/ui/design-system";

export default function CreateCoachPage() {
  const [state, formAction] = useFormState(adminCreateCoach, null);

  if (state?.ok === true) {
    return (
      <main className="page-shell">
        <Panel>
          <h1 className="page-title">Account Created</h1>
          <p className="mt-3 font-mono text-sm text-graphite">User ID: {state.userId}</p>
          <ButtonLink href="/admin/coaches" className="mt-5">Back to coaches</ButtonLink>
        </Panel>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Admin"
        title="Create Coach / Admin"
        description="Create privileged accounts through the protected admin flow."
        action={<ButtonLink href="/admin/coaches" variant="secondary">Cancel</ButtonLink>}
      />

      <Panel>
        <form action={formAction} className="space-y-5">
          {state && "error" in state && <InlineError message={state.error} />}

          <Field label="Name" htmlFor="name">
            <TextInput id="name" name="name" type="text" required />
          </Field>

          <Field label="Email" htmlFor="email">
            <TextInput id="email" name="email" type="email" required />
          </Field>

          <Field label="Password" htmlFor="password">
            <TextInput id="password" name="password" type="password" required minLength={8} />
          </Field>

          <label htmlFor="createAsAdmin" className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input id="createAsAdmin" name="createAsAdmin" type="checkbox" className="h-4 w-4 accent-accent focus-ring" />
            Create as Admin
          </label>

          <Button type="submit">Create User</Button>
        </form>
      </Panel>
    </main>
  );
}
