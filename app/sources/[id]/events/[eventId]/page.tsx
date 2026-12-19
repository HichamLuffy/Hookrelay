import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal";
import { getSource, getEvent } from "@/features/sources/queries";

export default function EventPage(props: PageProps<"/sources/[id]/events/[eventId]">) {
  return (
    <div className="mx-auto w-full max-w-3xl p-6">
      <Suspense fallback={<p className="opacity-70">Loading…</p>}>
        <EventDetail params={props.params} />
      </Suspense>
    </div>
  );
}

async function EventDetail({ params }: { params: Promise<{ id: string; eventId: string }> }) {
  const { id, eventId } = await params;
  const user = await requireUser();

  const source = await getSource(user.id, id);   // 1. prove the source is mine
  if (!source) notFound();
  const event = await getEvent(user.id ,source.id, eventId); // 2. only then look inside it
  if (!event) notFound();

  return (
    <>
      <Link href={`/sources/${source.id}`} className="text-sm underline">← {source.name}</Link>
      <h1 className="mt-2 text-xl font-semibold">Event {event.id}</h1>
      <p className="text-sm opacity-70">
        {event.receivedAt.toISOString()} · {event.bodySize} bytes · from {event.sourceIp ?? "unknown"}
      </p>

      <h2 className="mt-6 font-medium">Headers</h2>
      <pre className="mt-1 overflow-x-auto rounded border p-3 text-xs">{JSON.stringify(event.headers, null, 2)}</pre>

      <h2 className="mt-6 font-medium">Body</h2>
      <pre className="mt-1 overflow-x-auto rounded border p-3 text-xs">{renderBody(event.body)}</pre>
    </>
  );
}

// The database gives us bytes. Here, ONLY for display, we try to read them as text, and pretty-print if it is JSON.
function renderBody(body: Uint8Array): string {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(body); // fatal: throw on invalid UTF-8
  } catch {
    return `(binary data, ${body.byteLength} bytes)`;
  }
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text; // valid text but not JSON (form data, XML, plain text...)
  }
}