"use client";

import { useActionState } from "react";
import type { DestinationFormState } from "../actions";

type Props = {
    action: (prev: DestinationFormState, formData: FormData) => Promise<DestinationFormState>;
    submitLabel: string;
    initial?: { id: string; name: string; url: string; isActive: boolean };
};

export function DestinationForm({ action, submitLabel, initial }: Props) {
    const [state, formAction, pending] = useActionState(action, undefined);
    const values = state?.values ?? initial;

    return (
        <form action={formAction} className="flex w-full max-w-lg flex-col gap-4">
            {initial && <input type="hidden" name="id" value={initial.id} />}

            <label className="flex flex-col gap-1">
                Name
                <input
                    name="name"
                    defaultValue={values?.name}
                    placeholder="Billing service"
                    className="rounded border p-2"
                    required
                />
                {state?.errors?.name && <p className="text-sm text-red-600">{state.errors.name[0]}</p>}
            </label>

            <label className="flex flex-col gap-1">
                URL
                <input
                    name="url"
                    defaultValue={values?.url}
                    placeholder="https://api.example.com/webhooks"
                    inputMode="url"
                    className="rounded border p-2"
                    required
                />
                {state?.errors?.url && <p className="text-sm text-red-600">{state.errors.url[0]}</p>}
            </label>

            {initial && (
                <label className="flex items-center gap-2">
                    <input type="checkbox" name="isActive" defaultChecked={values?.isActive} />
                    Active
                </label>
            )}

            {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
            {state?.saved && <p className="text-sm text-green-600">Saved.</p>}

            <button
                disabled={pending}
                className="rounded bg-black p-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
                {pending ? "Saving…" : submitLabel}
            </button>
        </form>
    );
}