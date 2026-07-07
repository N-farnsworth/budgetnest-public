import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const household = await prisma.household.findUnique({
    where: { id: "default-household" },
  });

  if (!household?.passwordHash) {
    redirect("/setup");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          BudgetNest
        </p>
        <h1 className="mt-4 text-3xl font-bold text-white">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-400">
          Enter your household password to continue.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
