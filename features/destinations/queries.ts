import "server-only";
import { db } from "@/src/prisma/db";

export async function listDestinations(userId: string) {
    return db.orm.public.Destination
        .where({ userId })
        .select("id", "name", "url", "isActive", "createdAt")
        .orderBy((d) => d.createdAt.desc())
        .all();
}

export async function getDestination(userId: string, destinationId: string) {
    return db.orm.public.Destination.where({ id: destinationId, userId }).first();
}