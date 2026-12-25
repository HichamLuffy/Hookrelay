import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.url(),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  APP_URL: z
    .url()
    .default("http://localhost:3000")
    .transform((url) => url.replace(/\/+$/, "")),
  ALLOW_PRIVATE_DESTINATIONS: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
})
  .refine((e) => !(e.NODE_ENV === "production" && e.ALLOW_PRIVATE_DESTINATIONS), {
    message: "ALLOW_PRIVATE_DESTINATIONS must not be enabled in production",
    path: ["ALLOW_PRIVATE_DESTINATIONS"],
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:\n" + z.prettifyError(parsed.error));
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;