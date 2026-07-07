import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SetupForm } from "./SetupForm";

export default async function SetupPage() {
  const household = await prisma.household.findUnique({
    where: { id: "default-household" },
  });

  if (household?.passwordHash) {
    redirect("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          BudgetNest
        </p>
        <h1 className="mt-4 text-3xl font-bold text-white">
          Welcome! Set up your household.
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Choose a household name and a password to protect your budget data.
        </p>
        <SetupForm hasExistingHousehold={!!household} />
      </div>
    </main>
  );
}
