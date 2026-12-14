"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/lib/dal";
import { createSourceSchema } from "./schemas";
import { generateIngestToken } from "./token";

export type CreateSourceState =
  | {
      errors?: { name?: string[] };
      message?: string;
      values?: { name?: string };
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