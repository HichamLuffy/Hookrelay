import Link from "next/link";
import { listConnectionsForSource } from "../queries";
import { listDestinations } from "@/features/destinations/queries";
import { setConnectionActive, disconnect } from "../actions";
import { ConnectForm } from "./connect-form";

export async function SourceConnections({ userId, sourceId }: { userId: string; sourceId: string }) {
    const [connections, destinations] = await Promise.all([
        listConnectionsForSource(userId, sourceId),
        listDestinations(userId),
    ]);

    const destinationById = new Map(destinations.map((d) => [d.id, d]));
    const connectedIds = new Set(connections.map((c) => c.destinationId));
    const available = destinations.filter((d) => !connectedIds.has(d.id));

    return (
        <section className="mt-8">
            <h2 className="font-medium">Destinations</h2>

            {connections.length === 0 ? (
                <p className="mt-3 opacity-70">Not connected to any destination yet. Events are stored but go nowhere.</p>
            ) : (
                <ul className="mt-3 divide-y rounded border">
                    {connections.map((c) => {
                        const destination = destinationById.get(c.destinationId);
                        return (
                            <li key={c.id} className="flex items-center justify-between gap-4 p-3">
                                <span>
                                    <Link className="underline" href={`/destinations/${c.destinationId}`}>
                                        {destination?.name ?? "(unknown destination)"}
                                    </Link>
                                    <span className="block truncate text-xs opacity-60">{destination?.url}</span>
                                </span>

                                <span className="flex items-center gap-2">
                                    <span className="text-sm opacity-60">{c.isActive ? "active" : "paused"}</span>

                                    <form action={setConnectionActive}>
                                        <input type="hidden" name="connectionId" value={c.id} />
                                        <input type="hidden" name="isActive" value={String(!c.isActive)} />
                                        <button className="rounded border px-2 py-1 text-sm">
                                            {c.isActive ? "Pause" : "Resume"}
                                        </button>
                                    </form>

                                    <form action={disconnect}>
                                        <input type="hidden" name="connectionId" value={c.id} />
                                        <button className="rounded border px-2 py-1 text-sm">Disconnect</button>
                                    </form>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}

            <ConnectForm sourceId={sourceId} options={available.map((d) => ({ id: d.id, name: d.name }))} />
        </section>
    );
}