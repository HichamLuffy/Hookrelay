import "server-only";
import { db } from "@/src/prisma/db";

export async function listConnectionsForSource(userId: string, sourceId: string) {
    return db.orm.public.Connection
        .where({ userId, sourceId })
        .select("id", "sourceId", "destinationId", "isActive", "createdAt")
        .orderBy((c) => c.createdAt.desc())
        .all();
}

export async function listConnectionsForDestination(userId: string, destinationId: string) {
    return db.orm.public.Connection
        .where({ userId, destinationId })
        .select("id", "sourceId", "destinationId", "isActive", "createdAt")
        .orderBy((c) => c.createdAt.desc())
        .all();
}

export async function getConnection(userId: string, connectionId: string) {
    return db.orm.public.Connection.where({ id: connectionId, userId }).first();
}