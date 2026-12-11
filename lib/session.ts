import "server-only"
import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import { env } from "@/lib/env"

const COOKIE_NAME = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const key = new TextEncoder().encode(env.SESSION_SECRET);

async function sign(userId: string) {
    return new SignJWT({ sub: userId})
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(`${MAX_AGE_SECONDS}`)
        .sign(key);
}

export async function createSession(userId: string) {
    const token = await sign(userId);
    const jar = await cookies();
    jar.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: MAX_AGE_SECONDS,
    })
}

export async function getSessionUserId(): Promise<string | null> {
    const jar = await cookies();
    const token = jar.get(COOKIE_NAME)?.value;
    if (!token) return null;
    try {
        const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] })
        return typeof payload.sub === "string" ? payload.sub : null;
    } catch {
        return null;
    }
}

export async function deleteSession() {
    const jar = await cookies();
    jar.delete(COOKIE_NAME)
    
}