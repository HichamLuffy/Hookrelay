import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { env } from "@/lib/env";
import { requireUser } from "@/lib/dal";
import { getSource, listEvents } from "@/features/sources/queries";
import { RefreshButton } from "../components/refresh-button";
import { SourceConnections } from "@/features/connections/components/source-connections";


export default function SourcePage(props: PageProps<"/sources/[id]">) {
    return (
        <div className="mx-auto w-full max-w-3xl p-6">
            <Suspense fallback={<p className="opacity-70">Loading...</p>}>
                <SourceDetail params={props.params} />
            </Suspense>
            

        </div>
    )
}

async function SourceDetail({ params }: { params: Promise<{ id: string }>}) {
    const { id } = await params;
    const user = await requireUser();
    const source = await getSource(user.id, id);
    if (!source) notFound();

    const events = await listEvents(user.id, source.id);
    const ingestUrl = `${env.APP_URL}/api/ingest/${source.ingestToken}`;

    return (
    <>
      <Link href="/sources" className="text-sm underline">← Sources</Link>
      <h1 className="mt-2 text-2xl font-semibold">{source.name}</h1>

      <section className="mt-6">
        <h2 className="font-medium">Ingest URL</h2>
        <code className="mt-1 block overflow-x-auto rounded border p-2 text-sm">{ingestUrl}</code>
        <p className="mt-3 text-sm opacity-70">Try it:</p>
        <pre className="mt-1 overflow-x-auto rounded border p-2 text-xs">{`curl -i -X POST "${ingestUrl}" \\
            -H "Content-Type: application/json" \\
            -d '{"type":"order.created","id":"evt_1"}'`}
        </pre>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Events (latest 50)</h2>
          <RefreshButton />
        </div>

        {events.length === 0 ? (
          <p className="mt-3 opacity-70">Nothing received yet. Run the curl above.</p>
        ) : (
          <table className="mt-3 w-full text-left text-sm">
            <thead className="opacity-60">
              <tr>
                <th className="py-1">Received</th>
                <th>Type</th>
                <th>Size</th>
                <th>Key</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-t">
                  <td className="py-2">
                    <Link className="underline" href={`/sources/${source.id}/events/${e.id}`}>
                      {e.receivedAt.toISOString()}
                    </Link>
                  </td>
                  <td>{e.contentType ?? "-"}</td>
                  <td>{e.bodySize} B</td>
                  <td>{e.idempotencyKey ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Suspense fallback={<p className="mt-8 opacity-70">Loading destinations…</p>}>
          <SourceConnections userId={user.id} sourceId={source.id} />
        </Suspense>
      </section>
    </>
  );
}