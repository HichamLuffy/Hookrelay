import { z } from "zod";

export const signupSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
    email: z.email("Invalid email").trim().toLowerCase(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(128, "password is too long"),
});

export const loginSchema = z.object({
    email: z.email("Invalid email").trim().toLowerCase(),
    password: z.string().min(1, "Password is required"),
});

export type SignupInput = z.infer<typeof signupSchema>;