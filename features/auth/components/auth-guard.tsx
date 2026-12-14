import { requireUser } from "@/lib/dal";

export async function AuthGuard () {
    await requireUser();
    return null;
}