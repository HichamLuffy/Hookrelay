import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal";
import { getDestination } from "@/features/destinations/queries";
import { updateDestination, deleteDestination } from "@/features/destinations/actions";
import { DestinationForm } from "@/features/destinations/components/destination-form";
import { listConnectionsForDestination } from "@/features/connections/queries";
import { listSources } from "@/features/sources/queries";
import { ConfirmButton } from "@/features/destinations/components/confirm-button";

export default function DestinationPage(props: PageProps<"/destinations/[id]">) {
    return (
        <div className="mx-auto w-full max-w-3xl p-6">
            <Suspense fallback={<p className="opacity-70">Loading…</p>}>
                <DestinationDetail params={props.params} />
            </Suspense>
        </div>
    );
}

async function DestinationDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const user = await requireUser();

    const destination = await getDestination(user.id, id);
    if (!destination) notFound();

    const [connections, sources] = await Promise.all([
        listConnectionsForDestination(user.id, destination.id),
        listSources(user.id),
    ]);
    const sourceById = new Map(sources.map((s) => [s.id, s]));

    return (
        <>
            <Link href="/destinations" className="text-sm underline">← Destinations</Link>
            <h1 className="mt-2 mb-6 text-2xl font-semibold">{destination.name}</h1>

            <DestinationForm
                action={updateDestination}
                submitLabel="Save changes"
                initial={{
                    id: destination.id,
                    name: destination.name,
                    url: destination.url,
                    isActive: destination.isActive,
                }}
            />

            <section className="mt-8">
                <h2 className="font-medium">Signing secret</h2>
                <code className="mt-1 block overflow-x-auto rounded border p-2 text-sm">{destination.signingSecret}</code>
                <p className="mt-1 text-sm opacity-70">Used in Slice 3 to sign every delivery so the receiver can verify it came from you.</p>
            </section>

            <section className="mt-8">
                <h2 className="font-medium">Sources sending here</h2>
                {connections.length === 0 ? (
                    <p className="mt-2 opacity-70">None yet. Connect it from a source page.</p>
                ) : (
                    <ul className="mt-2 divide-y rounded border">
                        {connections.map((c) => {
                            const source = sourceById.get(c.sourceId);
                            return (
                                <li key={c.id} className="flex items-center justify-between p-3">
                                    <Link className="underline" href={`/sources/${c.sourceId}`}>
                                        {source?.name ?? "(unknown source)"}
                                    </Link>
                                    <span className="text-sm opacity-60">{c.isActive ? "active" : "paused"}</span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            <section className="mt-10 border-t pt-6">
                <form action={deleteDestination}>
                    <input type="hidden" name="id" value={destination.id} />
                    <ConfirmButton
                        message="Delete this destination and all its connections?"
                        className="rounded border border-red-600 px-3 py-2 text-red-600 disabled:opacity-50"
                    >
                        Delete destination
                    </ConfirmButton>
                </form>
            </section>
        </>
    );
}