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
    <main className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
        <p className="text-sm font-medium uppercase tracking-widest text-sage">
          BudgetNest
        </p>
        <h1 className="mt-4 font-heading text-3xl text-navy">
          Welcome! Set up your household.
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Choose a household name and a password to protect your budget data.
        </p>
        <SetupForm hasExistingHousehold={!!household} />
      </div>
    </main>
  );
}
