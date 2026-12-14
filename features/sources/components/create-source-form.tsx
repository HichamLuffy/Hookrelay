"use client";

import { useActionState } from "react";
import { createSource } from "../actions";

export function CreateSourceForm() {
    const [state, action, pending] = useActionState(createSource, undefined);

    return (
        <form action={action} className="flex w-full max-w-sm flex-col gap-4">
            <h1 className="text-2xl font-semibold" >New source</h1>

            <label className="flex flex-col gap-1">
                Name
                <input
                    name="name"
                    defaultValue={state?.values?.name}
                    placeholder="Stripe production"
                    className="rounded border p-2"
                    required/>
                {state?.errors?.name && <p className="text-sm text-red-600">{state.errors.name[0]}</p>}

            </label>
            {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
            <button disabled={pending} className="rounded bg-black p-2 text-white disabled:opacity-50 dark:bg-white dark:text-black">
                {pending? "Creating…" : "Create source"}
            </button>
        </form>
    )
}