"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function RefreshButton() {
    const router = useRouter();
    const [pending, startTransition] = useTransition();

    return (
        <button
            onClick={() => startTransition(() => router.refresh())}
            disabled={pending}
            className="rounded border px-3 py-1 text-sm disabled:opacity-50"
        >
            {pending ? "Refreshing" : "Refresh"}
        </button>
    )
}