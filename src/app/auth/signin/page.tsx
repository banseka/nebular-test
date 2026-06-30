"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { InlineError } from "@/components/ui/InlineError";
import { Button, Field, Panel, TextInput } from "@/components/ui/design-system";

export default function SigninPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setError(null);

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
      setError("Email and password are required");
      setPending(false);
      return;
    }

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid email or password");
      setPending(false);
      return;
    }

    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();
    const role = session?.user?.role;

    const redirectMap: Record<string, string> = {
      STUDENT: "/programs",
      COACH: "/coach/programs",
      ADMIN: "/admin",
    };

    router.push(redirectMap[role] || "/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <Panel className="w-full max-w-md">
        <p className="eyebrow mb-2">Nebula</p>
        <h1 className="page-title">Sign in</h1>
        <p className="mt-2 text-sm leading-6 text-graphite">
          Welcome back to Nebula
        </p>

        <form action={handleSubmit} className="mt-6 space-y-4">
          {error && <InlineError message={error} />}

          <Field label="Email" htmlFor="email">
            <TextInput
              id="email"
              name="email"
              type="email"
              required
            />
          </Field>

          <Field label="Password" htmlFor="password">
            <TextInput
              id="password"
              name="password"
              type="password"
              required
            />
          </Field>

          <Button
            type="submit"
            disabled={pending}
            className="w-full"
          >
            {pending ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-graphite">
          No account?{" "}
          <a href="/auth/signup" className="focus-ring rounded-sm font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
            Sign up
          </a>
        </p>
      </Panel>
    </main>
  );
}
