import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { renameProfile, deleteProfile } from "@/app/actions";
import { ProfileSettings } from "../_components/ProfileSettings";
import { ConnectedBanks } from "../_components/ConnectedBanks";
import { PlaidLinkButton } from "../_components/PlaidLinkButton";
import { SyncButton } from "../_components/SyncButton";

export const dynamic = "force-dynamic";

type SettingsPageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function SettingsPage({ params }: SettingsPageProps) {
  const { profileId } = await params;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      household: true,
      plaidItems: { select: { id: true, institutionName: true } },
    },
  });

  if (!profile) {
    notFound();
  }

  const renameProfileAction = renameProfile.bind(null, profile.id);
  const deleteProfileAction = deleteProfile.bind(null, profile.id);

  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-xl font-semibold mb-6">Settings</h1>

      <div className="space-y-8">
        <div>
          <h2 className="text-lg font-medium mb-4">Connected Banks</h2>
          <div className="flex flex-wrap items-center gap-4">
            <PlaidLinkButton profileId={profile.id} />
            <SyncButton
              profileId={profile.id}
              hasLinkedAccounts={profile.plaidItems.length > 0}
            />
          </div>
          <div className="mt-4">
            <ConnectedBanks profileId={profile.id} plaidItems={profile.plaidItems} />
          </div>
        </div>

        <div>
          <h2 className="text-lg font-medium mb-4">Profile</h2>
          <ProfileSettings
            profileName={profile.name}
            renameAction={renameProfileAction}
            deleteAction={deleteProfileAction}
          />
        </div>
      </div>
    </section>
  );
}
