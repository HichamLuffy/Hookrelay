"use client";

import { useActionState } from "react";
import { connect } from "../actions";

type Props = {
    sourceId: string;
    options: { id: string; name: string }[];
};

export function ConnectForm({ sourceId, options }: Props) {
    const [state, action, pending] = useActionState(connect, undefined);

    if (options.length === 0) {
        return <p className="mt-3 text-sm opacity-70">No more destinations to connect. Create one in Destinations.</p>;
    }

    return (
        <form action={action} className="mt-3 flex items-center gap-2">
            <input type="hidden" name="sourceId" value={sourceId} />
            <select name="destinationId" className="rounded border p-2" defaultValue="" required>
                <option value="" disabled>Choose a destination…</option>
                {options.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                ))}
            </select>
            <button disabled={pending} className="rounded border px-3 py-2 disabled:opacity-50">
                {pending ? "Connecting…" : "Connect"}
            </button>
            {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
        </form>
    );
}