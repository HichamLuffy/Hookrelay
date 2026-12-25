import { Suspense } from "react";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { DestinationForm } from "@/features/destinations/components/destination-form";
import { createDestination } from "@/features/destinations/actions";

export default function NewDestinationPage() {
    return (
        <div className="flex flex-1 items-center justify-center p-6">
            <Suspense fallback={null}>
                <AuthGuard />
            </Suspense>
            <DestinationForm action={createDestination} submitLabel="Create destination" />
        </div>
    );
}