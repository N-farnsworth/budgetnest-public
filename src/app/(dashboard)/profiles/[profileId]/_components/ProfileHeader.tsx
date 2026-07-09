import Link from "next/link";

type ProfileHeaderProps = {
  householdName: string;
  profileName: string;
};

export function ProfileHeader({
  householdName,
  profileName,
}: ProfileHeaderProps) {
  return (
    <>
      <Link href="/" className="text-sm text-sage hover:text-sage-light">
        &larr; Back to profiles
      </Link>

      <div className="mt-10 rounded-2xl border border-border bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sage">
          {householdName}
        </p>

        <h1 className="mt-4 font-heading text-4xl text-navy">
          {profileName}&apos;s Budget
        </h1>

        <p className="mt-4 max-w-2xl text-text-secondary">
          This is the private budget dashboard for this profile. Manual
          transactions let us prove the budgeting engine before Plaid sync.
        </p>
      </div>
    </>
  );
}
