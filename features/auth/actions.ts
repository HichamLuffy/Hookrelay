"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/src/prisma/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import { loginSchema, signupSchema } from "./schemas";
import { isUniqueViolation } from "@/lib/db-errors";

//TODO No rate limiting on login: someone can try many passwords. 
//TODO Login timing differs slightly when the user does not exist. Acceptable for an MVP.
//TODO No email verification.

type FormState = {
    errors?: {
        name?: string[];
        email?: string[];
        username?: string[];
        password?: string[];
    };
    values?: {
        name?: string;
        email?: string;
        username?: string;
    };
    message?: string;
};

export async function signup(_prev: FormState, formData: FormData) {
    const raw = Object.fromEntries(formData);
    const parsed = signupSchema.safeParse(raw);

    if (!parsed.success) {
        return {
            errors: fieldErrors(parsed.error),
            values: { name: String(raw.name ?? ""), email: String(raw.email ?? "") },
        };
    }

    const { name, email, username, password } = parsed.data;
    let userId: string;

    try {
        const user = await db.orm.public.User.create({
            name,
            email,
            username,
            passwordHash: await hashPassword(password),
        });
        userId = user.id;

    } catch (error) {
        if (isUniqueViolation(error)) {
            const emailTaken = await db.orm.public.User.whereUnique({ email }).first();
            return {
                errors: emailTaken
                    ? { email: ["this email is already registered"] }
                    : { username: ["this username is already taken"] },
                values: { name, email, username },
            };
        }
        console.error("signup failed", error);
        return { message: "Something went wrong. Please try again."};
    }
    await createSession(userId);
    redirect("/");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
    const raw = Object.fromEntries(formData);
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
        return { errors: fieldErrors(parsed.error), values: { email: String(raw.email ?? "") } };
    }

    const { email, password } = parsed.data;
    const user = await db.orm.public.User.whereUnique({ email }).first();

    const ok = user ? await verifyPassword(user.passwordHash, password) : false;
    if (!user || !ok) {
        return { message: "Invalid email or password", values: { email } };
    }

    await createSession(user.id);
    redirect("/")
}

export async function logout() {
    await deleteSession();
    redirect("/login");
}

function fieldErrors(error: z.ZodError) {
    return z.flattenError(error).fieldErrors as Record<string, string[] | undefined>
}
