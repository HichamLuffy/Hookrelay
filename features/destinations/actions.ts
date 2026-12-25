"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/lib/dal";
import {
    createDestinationSchema,
    destinationIdSchema,
    updateDestinationSchema,
} from "./schemas";
import { generateSigningSecret } from "./secret";
import { getDestination } from "./queries";

export type DestinationFormState =
    | {
          errors?: { name?: string[]; url?: string[] };
          message?: string;
          saved?: boolean;
          values?: { name?: string; url?: string; isActive?: boolean };
      }
    | undefined;

export async function createDestination(
    _prev: DestinationFormState,
    formData: FormData,
): Promise<DestinationFormState> {
    const user = await requireUser();

    const raw = Object.fromEntries(formData);
    const parsed = await createDestinationSchema.safeParseAsync(raw); 
    if (!parsed.success) {
        return {
            errors: z.flattenError(parsed.error).fieldErrors,
            values: { name: String(raw.name ?? ""), url: String(raw.url ?? "") },
        };
    }

    let destinationId: string;
    try {
        const destination = await db.orm.public.Destination.create({
            userId: user.id,
            name: parsed.data.name,
            url: parsed.data.url,
            signingSecret: generateSigningSecret(),
        });
        destinationId = destination.id;
    } catch (error) {
        console.error("createDestination failed", error);
        return {
            message: "Something went wrong. Please try again.",
            values: { name: parsed.data.name, url: String(raw.url ?? "") },
        };
    }

    revalidatePath("/destinations");
    redirect(`/destinations/${destinationId}`);
}

export async function updateDestination(
    _prev: DestinationFormState,
    formData: FormData,
): Promise<DestinationFormState> {
    const user = await requireUser();

    const raw = Object.fromEntries(formData);
    const parsed = await updateDestinationSchema.safeParseAsync(raw);
    if (!parsed.success) {
        return {
            errors: z.flattenError(parsed.error).fieldErrors,
            values: {
                name: String(raw.name ?? ""),
                url: String(raw.url ?? ""),
                isActive: raw.isActive === "on",
            },
        };
    }

    const { id, name, url, isActive } = parsed.data;

    const existing = await getDestination(user.id, id);
    if (!existing) return { message: "Destination not found." };

    try {
        await db.orm.public.Destination.where({ id, userId: user.id }).update({ name, url, isActive });
    } catch (error) {
        console.error("updateDestination failed", error);
        return { message: "Something went wrong. Please try again.", values: { name, url, isActive } };
    }

    revalidatePath("/destinations");
    revalidatePath(`/destinations/${id}`);
    return { saved: true, values: { name, url, isActive } };
}

export async function deleteDestination(formData: FormData): Promise<void> {
    const user = await requireUser();

    const parsed = destinationIdSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return;

    await db.orm.public.Destination.where({ id: parsed.data.id, userId: user.id }).delete();

    revalidatePath("/destinations");
    redirect("/destinations"); 
}