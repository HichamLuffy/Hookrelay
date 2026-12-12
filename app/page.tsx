
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { LogoutButton } from "@/features/auth/components/logout-button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <Suspense fallback={<p>Loading...</p>}>
        <Welcome />
      </Suspense>
    </div>
  );
}

async function Welcome() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  return (
    <>
      <h1 className="text-3xl font-semibold">
        Welcome, {user.name}
      </h1>
      <p className="text-sm opacity-70">{user.email}</p>
      <LogoutButton />
    </>
  );
}
