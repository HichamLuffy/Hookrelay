import "server-only"
import { hash, verify } from "@node-rs/argon2"

export function hashPassword(plain: string){
    return hash(plain);
}

export function verifyPassword(hashed: string, plain: string) {
    return verify(hashed, plain)
}