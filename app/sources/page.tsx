import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { listSources } from "@/features/sources/queries";
import { $ZodSet } from "zod/v4/core";
import { DeleteSource } from "@/features/sources/components/delete-source";


export default function SourcePage() {
    return (
        <div className="mx-auto w-full max-w-3xl p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Sources</h1>
                <Link href="/sources/new" className="rounded bg-black px-3 py-3 text-white dark:bg-white dark:text-black"> New source </Link>
            </div>
            <Suspense fallback={<p className="mt-6 opacity-70">Loading...</p>}>
                <SourcesList />
            </Suspense>

        </div>
    )
}

async function SourcesList() {
    const user = await requireUser();
    const sources = await listSources(user.id);

    if (sources.length === 0){
        return <p className="mt-6 opacity-70"> No sources yet. Create your first one</p>
    }
    return (
        <ul className="mt-6 divide-y rounded border">
            {sources.map((s) => (
                <li key={s.id}>
                    <Link href={`/sources/${s.id}`} className="flex items-center justify-between p-4 hover:bg-black/5 dark:hover:bg-white/10">
                        <span className="font-medium">{s.name}</span>
                        <span className="text-sm opacity-60">
                            {s.isActive ? "active" : "disabled"} · {s.createdAt.toISOString().slice(0, 10)}
                        </span>
                    </Link>
                    <DeleteSource sourceId={s.id} />
                </li>
            ))}
            

        </ul>
    )
    
}