"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/lib/dal";
import { isUniqueViolation } from "@/lib/db-errors";
import { getSource } from "@/features/sources/queries";
import { getDestination } from "@/features/destinations/queries";
import { getConnection } from "./queries";

const idSchema = z.string().min(1).max(64);

const connectSchema = z.object({ sourceId: idSchema, destinationId: idSchema });
const setActiveSchema = z.object({ connectionId: idSchema, isActive: z.enum(["true", "false"]) });
const disconnectSchema = z.object({ connectionId: idSchema });

export type ConnectState = { message?: string; success?: boolean } | undefined;

export async function connect(_prev: ConnectState, formData: FormData): Promise<ConnectState> {
    const user = await requireUser();

    const parsed = connectSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { message: "Pick a destination." };
    const { sourceId, destinationId } = parsed.data;

    // THE ownership check. Both rows must belong to the current user.
    const [source, destination] = await Promise.all([
        getSource(user.id, sourceId),
        getDestination(user.id, destinationId),
    ]);
    if (!source || !destination) return { message: "Source or destination not found." };

    try {
        await db.orm.public.Connection.create({ userId: user.id, sourceId, destinationId });
    } catch (error) {
        if (isUniqueViolation(error)) return { message: "Already connected." };
        console.error("connect failed", error);
        return { message: "Something went wrong. Please try again." };
    }

    revalidatePath(`/sources/${sourceId}`);
    revalidatePath(`/destinations/${destinationId}`);
    return { success: true };
}

export async function setConnectionActive(formData: FormData): Promise<void> {
    const user = await requireUser();

    const parsed = setActiveSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return;

    const connection = await getConnection(user.id, parsed.data.connectionId);
    if (!connection) return;

    // We send the TARGET state ("true"/"false"), not "toggle": repeating the same click is harmless.
    await db.orm.public.Connection
        .where({ id: connection.id, userId: user.id })
        .update({ isActive: parsed.data.isActive === "true" });

    revalidatePath(`/sources/${connection.sourceId}`);
    revalidatePath(`/destinations/${connection.destinationId}`);
}

export async function disconnect(formData: FormData): Promise<void> {
    const user = await requireUser();

    const parsed = disconnectSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return;

    const connection = await getConnection(user.id, parsed.data.connectionId);
    if (!connection) return;

    await db.orm.public.Connection.where({ id: connection.id, userId: user.id }).delete();

    revalidatePath(`/sources/${connection.sourceId}`);
    revalidatePath(`/destinations/${connection.destinationId}`);
}