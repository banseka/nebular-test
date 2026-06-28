"use client";

import { useFormState } from "react-dom";
import { adminCreateCoach } from "@/app/admin/coaches/new/actions";

export default function CreateCoachPage() {
  const [state, formAction] = useFormState(adminCreateCoach, null);

  if (state?.ok === true) {
    return (
      <div>
        <h1>Account Created</h1>
        <p>User created successfully (ID: {state.userId}).</p>
        <a href="/admin/coaches">Back to coaches</a>
      </div>
    );
  }

  return (
    <form action={formAction}>
      <h1>Create Coach / Admin</h1>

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

      <div>
        <label htmlFor="createAsAdmin">
          <input id="createAsAdmin" name="createAsAdmin" type="checkbox" />
          Create as Admin
        </label>
      </div>

      <button type="submit">Create User</button>

      <p><a href="/admin/coaches">Cancel</a></p>
    </form>
  );
}
