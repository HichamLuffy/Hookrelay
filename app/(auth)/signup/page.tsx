import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { SignupForm } from "@/features/auth/components/signup-form";

export default function SignupPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>
      <SignupForm />
    </div>
  );
}

// Reading the cookie is request-time data, so it lives in its own component inside <Suspense>
// (required because cacheComponents is enabled).
async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/");
  return null;
}