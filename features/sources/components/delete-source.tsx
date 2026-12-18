"use client";

import { useActionState } from "react";
import { deleteSource } from "../actions";

type Props = {
    sourceId: string;
};

export function DeleteSource({ sourceId }: Props) {
    const [state, action, pending] = useActionState(
        deleteSource,
        undefined
    );

    return (
        <form
            action={action}
            onSubmit={(event) => {
                if (!window.confirm("Are you sure you want to delete this source?")) {
                    event.preventDefault();
                }
            }}
        >
            <input
                type="hidden"
                name="sourceId"
                value={sourceId}
            />

            <button type="submit" disabled={pending}>
                {pending ? "Deleting..." : "Delete source"}
            </button>

            {state?.message && (
                <p role="alert">{state.message}</p>
            )}
        </form>
    );
}