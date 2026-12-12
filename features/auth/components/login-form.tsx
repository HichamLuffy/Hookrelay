"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "../actions";

export function SigninForm() {
    const [state, action, pending] = useActionState(login, undefined)

    return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-2xl font-semibold">Create your account</h1>


      <label className="flex flex-col gap-1">
        Email
        <input name="email" type="email" defaultValue={state?.values?.email} className="rounded border p-2" required />
        {state?.errors?.email && <p className="text-sm text-red-600">{state.errors.email[0]}</p>}
      </label>

      <label className="flex flex-col gap-1">
        Password
        <input name="password" type="password" className="rounded border p-2" required />
        {state?.errors?.password && <p className="text-sm text-red-600">{state.errors.password[0]}</p>}
      </label>

      {state?.message && <p className="text-sm text-red-600">{state.message}</p>}

      <button disabled={pending} className="rounded bg-black p-2 text-white disabled:opacity-50 dark:bg-white dark:text-black">
        {pending ? "Creating..." : "Sign up"}
      </button>

      <p className="text-sm">
        Dont have an account? <Link href="/signup" className="underline">Create accont</Link>
      </p>
    </form>
  );
}