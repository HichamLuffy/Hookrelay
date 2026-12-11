import "server-only"
import { cache } from "react"
import { db } from "@/src/prisma/db"
import { getSessionUserId } from "./session"

export const getCurrentUser = cache(async () => {
    const userId = await getSessionUserId();
    if (!userId) return null;

    return db.orm.public.User
        .where({ id: userId })
        .select("id", "email", "name")
        .first();
});