import "server-only"
import { cache } from "react"
import { db } from "@/src/prisma/db"
import { getSessionUserId } from "./session"
import { redirect } from "next/navigation";

export const getCurrentUser = cache(async () => {
    const userId = await getSessionUserId();
    if (!userId) return null;

    return db.orm.public.User
        .where({ id: userId })
        .select("id", "email", "name")
        .first();
});

export async function requireUser() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    return user
    
}
