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
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-navy">Payee Aliases</h1>
        <a
          href={`/profiles/${profileId}`}
          className="rounded-xl border border-border px-4 py-2 text-sm text-text-secondary transition hover:border-sage hover:text-sage"
        >
          Back to budget
        </a>
      </div>

      <p className="mt-3 text-sm text-text-secondary">
        Map ugly bank payee names to clean display names. Aliases apply to newly synced transactions going forward.
      </p>

      <div className="mt-8 rounded-xl border border-border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-text-primary">Add New Alias</h2>
        <PayeeAliasForm action={createAction} />
      </div>

      {aliases.length === 0 ? (
        <div className="mt-8 rounded-xl border border-border bg-white p-8 text-center shadow-sm">
          <p className="text-text-secondary">No payee aliases yet. Add one above.</p>
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-border bg-white shadow-sm">
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-medium text-text-secondary">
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
    </>
  );
}
