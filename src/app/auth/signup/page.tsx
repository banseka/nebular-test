"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { signup } from "@/app/auth/signup/actions";
import type { SignupState } from "@/app/auth/signup/actions";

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
    <form onSubmit={handleSubmit}>
      <h1>Sign Up</h1>

      {state && "error" in state && <p style={{ color: "red" }}>{state.error}</p>}

      <div>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" required />
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={8} />
      </div>

      <button type="submit" disabled={pending}>
        {pending ? "Signing up..." : "Sign Up"}
      </button>

      <p>
        Already have an account? <a href="/auth/signin">Sign in</a>
      </p>
    </form>
  );
}
