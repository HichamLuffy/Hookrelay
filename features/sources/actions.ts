"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/lib/dal";
import { createSourceSchema } from "./schemas";
import { generateIngestToken } from "./token";
import { revalidatePath } from "next/cache";

export type CreateSourceState =
  | {
      errors?: { name?: string[] };
      message?: string;
      values?: { name?: string };
    }
  | undefined;

export type DeleteSourceState =
    | {
        message?: string;
        success?: boolean;
    }
    | undefined;

export async function createSource(_prev: CreateSourceState, formData: FormData): Promise<CreateSourceState> {
    const user = await requireUser();

    const raw = Object.fromEntries(formData);
    const parsed = createSourceSchema.safeParse(raw);
    if (!parsed.success){
        return {
            errors: z.flattenError(parsed.error).fieldErrors,
            values: { name: String(raw.name ?? "")},
        };
    }

    let sourceId: string;
    try {
        const source = await db.orm.public.Source.create({
            userId: user.id,
            name: parsed.data.name,
            ingestToken: generateIngestToken(),
        });
        sourceId = source.id
    } catch (error) {
        console.error("createSource failed", error);
        return { message: "Something went wrong. Plase try again.", values: {name: parsed.data.name }}
    }
    redirect(`/sources/${sourceId}`);
}

async function deleteSourceById(sourceId: string) {
    const user = await requireUser();
    try {
        const deletedSource = await db.orm.public.Source.where({
            id: sourceId,
            userId: user.id,
        })
        .delete()
        if (!deletedSource)
            return { success: false, message: "source not found" }
        revalidatePath("/sources");
        return { success: true, message: "source deleted successfully" };
    } catch (error) {
        console.error("deleteSource failed", error);
        return { success: false, message: "Something went wrong please try again." }
    }
}

export async function deleteSource(_prev: DeleteSourceState, formData: FormData): Promise<DeleteSourceState> {
    const sourceId = String(formData.get("sourceId") ?? "");

    if (!sourceId)
        return { message: "Source ID is required"};
    return await deleteSourceById(sourceId)
}