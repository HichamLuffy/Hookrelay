import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { listDestinations } from "@/features/destinations/queries";

export default function DestinationsPage() {
    return (
        <div className="mx-auto w-full max-w-3xl p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Destinations</h1>
                <Link href="/destinations/new" className="rounded bg-black px-3 py-3 text-white dark:bg-white dark:text-black">
                    New destination
                </Link>
            </div>
            <Suspense fallback={<p className="mt-6 opacity-70">Loading…</p>}>
                <DestinationsList />
            </Suspense>
        </div>
    );
}

async function DestinationsList() {
    const user = await requireUser();
    const destinations = await listDestinations(user.id);

    if (destinations.length === 0) {
        return <p className="mt-6 opacity-70">No destinations yet. Create your first one.</p>;
    }
    return (
        <ul className="mt-6 divide-y rounded border">
            {destinations.map((d) => (
                <li key={d.id}>
                    <Link href={`/destinations/${d.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-black/5 dark:hover:bg-white/10">
                        <span>
                            <span className="font-medium">{d.name}</span>
                            <span className="block truncate text-sm opacity-60">{d.url}</span>
                        </span>
                        <span className="text-sm opacity-60">{d.isActive ? "active" : "paused"}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}