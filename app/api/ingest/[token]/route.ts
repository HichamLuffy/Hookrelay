import { db } from "@/src/prisma/db";
import { isUniqueViolation } from "@/lib/db-errors";
import { BodyTooLargeError, readBodyWithLimit } from "@/lib/http";
import { trim } from "zod";

const MAX_BODY_BYTES = 1_000_000;
const MAX_KEY_LENGTH = 255;

const SENSITIVE_HEADERS = new Set(["cookie", "authorization", "proxy-authorization"])

function json(body: unknown, status: number) {
    return Response.json(body, { status })
}

export async function POST(request: Request, ctx: RouteContext<"/api/ingest/[token]">) {
    const { token } = await ctx.params;

    const source = await db.orm.public.Source.whereUnique({ ingestToken: token }).first();
    if (!source || !source.isActive) return json({error: "not_found"}, 404);

    let body: Uint8Array;
    try {
        body = await readBodyWithLimit(request, MAX_BODY_BYTES);
    } catch (error) {
        if (error instanceof BodyTooLargeError) return json({ error: "payload_too_large" }, 413);
        console.error("ingest: reading body failed", error);
        return json({ error: "bad_request" }, 400);
    }

    const idempotencyKey = request.headers.get("idempotency-key")?.trim() || null
    if (idempotencyKey && idempotencyKey.length > MAX_KEY_LENGTH) {
        return json({ error: "idempotency_key_too_long"}, 400);
    }

    const headers: Record<string, string> = {};
    request.headers.forEach((value, name) => {
        if (!SENSITIVE_HEADERS.has(name)) headers[name] = value;
    })

    const sourceIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;

    try {
        const event = await db.orm.public.Event.create({
            sourceId: source.id,
            idempotencyKey,
            headers,
            body,
            bodySize: body.byteLength,
            contentType: request.headers.get("content-type"),
            sourceIp,
        });
        return json({ event_id: event.id}, 202);

    } catch (error) {
        if (idempotencyKey && isUniqueViolation(error)) {
            const existing = await db.orm.public.Event
                .where({ sourceId: source.id, idempotencyKey})
                .select("id")
                .first();
            if (existing) return json({ event_id: existing.id, duplicate: true}, 200)
        }
        console.error("ingest: insert failedm", error);
        return json({ error: "internal_error"}, 500);
    }

}