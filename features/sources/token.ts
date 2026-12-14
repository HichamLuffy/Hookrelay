import { randomBytes } from "node:crypto";

export function generateIngestToken(): string {
    return randomBytes(24).toString("base64url")
}