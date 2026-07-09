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
    <main className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
        <p className="text-sm font-medium uppercase tracking-widest text-sage">
          BudgetNest
        </p>
        <h1 className="mt-4 font-heading text-3xl text-navy">Welcome back</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Enter your household password to continue.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
