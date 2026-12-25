import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";
import { UnsafeUrlError, validateDestinationUrl } from "@/lib/ssrf";

const policy = {
    allowPrivate: env.ALLOW_PRIVATE_DESTINATIONS,
    requireHttps: env.NODE_ENV === "production",
};

export const destinationUrlSchema = z
    .string()
    .trim()
    .min(1, "URL is required")
    .max(2048, "URL is too long (2048 max)")
    .transform(async (raw, ctx) => {
        try {
            const url = await validateDestinationUrl(raw, policy);
            return url.href; // normalized: this is what we store
        } catch (error) {
            if (error instanceof UnsafeUrlError) {
                ctx.issues.push({ code: "custom", message: error.message, input: raw });
                return z.NEVER;
            }
            throw error; // a real bug, don't disguise it as a validation error
        }
    });

const idSchema = z.string().min(1).max(64);

export const createDestinationSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(60, "Name is too long (Max is 60)"),
    url: destinationUrlSchema,
});

export const updateDestinationSchema = createDestinationSchema.extend({
    id: idSchema,
    isActive: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
});

export const destinationIdSchema = z.object({ id: idSchema });