import { Suspense } from "react";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { CreateSourceForm } from "@/features/sources/components/create-source-form";

export default function NewSourcePage() {
    return (
        <div className="flex flex-1 items-center justify-center p-6">
            <Suspense fallback={null}>
                <AuthGuard />
            </Suspense>
            <CreateSourceForm />
        </div>
    )
}