import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createPayeeAlias, deletePayeeAlias } from "./actions";
import { PayeeAliasForm } from "./PayeeAliasForm";
import { PayeeAliasRow } from "./PayeeAliasRow";

export const dynamic = "force-dynamic";

type PayeesPageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function PayeesPage({ params }: PayeesPageProps) {
  const { profileId } = await params;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { id: true, name: true },
  });

  if (!profile) {
    notFound();
  }

  const aliases = await prisma.payeeAlias.findMany({
    where: { profileId },
    orderBy: { rawPayee: "asc" },
  });

  const createAction = createPayeeAlias.bind(null, profileId);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Payee Aliases</h1>
          <a
            href={`/profiles/${profileId}`}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Back to budget
          </a>
        </div>

        <p className="mt-3 text-sm text-slate-400">
          Map ugly bank payee names to clean display names. Aliases apply to newly synced transactions going forward.
        </p>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold">Add New Alias</h2>
          <PayeeAliasForm action={createAction} />
        </div>

        {aliases.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
            <p className="text-slate-400">No payee aliases yet. Add one above.</p>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900">
            <div className="border-b border-slate-800 px-4 py-3">
              <p className="text-sm font-medium text-slate-400">
                {aliases.length} alias{aliases.length !== 1 ? "es" : ""}
              </p>
            </div>
            {aliases.map((alias) => {
              const deleteAction = deletePayeeAlias.bind(null, profileId);
              return (
                <PayeeAliasRow
                  key={alias.id}
                  alias={alias}
                  deleteAction={deleteAction}
                />
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
