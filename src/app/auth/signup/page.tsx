"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { signup } from "@/app/auth/signup/actions";
import type { SignupState } from "@/app/auth/signup/actions";
import { InlineError } from "@/components/ui/InlineError";
import { Button, Field, Panel, TextInput } from "@/components/ui/design-system";

export default function SignupPage() {
  const router = useRouter();
  const [state, setState] = useState<SignupState>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setPending(true);
    setState(null);

    const result = await signup(null, formData);
    if (!result?.ok) {
      setState(result);
      setPending(false);
      return;
    }

    const res = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });

    if (res?.error) {
      setState({ ok: false, error: "Account created, but automatic sign in failed" });
      setPending(false);
      return;
    }

    router.push("/programs");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <Panel className="w-full max-w-md">
        <p className="eyebrow mb-2">Student access</p>
        <h1 className="page-title">Sign up</h1>
        <p className="mt-2 text-sm leading-6 text-graphite">
          Create your Nebula account
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {state && "error" in state && <InlineError message={state.error} />}

          <Field label="Name" htmlFor="name">
            <TextInput
              id="name"
              name="name"
              type="text"
              required
            />
          </Field>

          <Field label="Email" htmlFor="email">
            <TextInput
              id="email"
              name="email"
              type="email"
              required
            />
          </Field>

          <Field label="Password" htmlFor="password" hint="Use at least 8 characters.">
            <TextInput
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
            />
          </Field>

          <Button
            type="submit"
            disabled={pending}
            className="w-full"
          >
            {pending ? "Signing up..." : "Sign up"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-graphite">
          Already have an account?{" "}
          <a href="/auth/signin" className="focus-ring rounded-sm font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
            Sign in
          </a>
        </p>
      </Panel>
    </main>
  );
}
