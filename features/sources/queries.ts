import "server-only"
import { db } from "@/src/prisma/db";

export async function listSources(userId: string) {
    return db.orm.public.Source
        .where({ userId })
        .select("id", "name", "isActive", "createdAt")
        .orderBy((s) => s.createdAt.desc())
        .all();
}

export async function getSource(userId: string, sourceId: string) {
        return db.orm.public.Source.where({ id: sourceId, userId }).first()
}

export async function listEvents(userId: string,sourceId: string, limit = 50) {
    const source = await getSource(userId, sourceId)
    if (!source) return [];
    return db.orm.public.Event
        .where({ sourceId })
        .select("id", "receivedAt", "contentType", "bodySize", "idempotencyKey", "sourceIp")
        .orderBy((e) => e.receivedAt.desc())
        .limit(limit)
        .all();
}

export async function getEvent(userId: string, sourceId:string, evenitId: string) {
    const source = await getSource(userId, sourceId);
    if (!source) return null;
    return db.orm.public.Event.where({ id: evenitId, sourceId}).first();
}