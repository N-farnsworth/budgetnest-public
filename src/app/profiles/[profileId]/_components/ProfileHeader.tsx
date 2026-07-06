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
      <Link href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
        ← Back to profiles
      </Link>

      <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          {householdName}
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight">
          {profileName}&apos;s Budget
        </h1>

        <p className="mt-4 max-w-2xl text-slate-300">
          This is the private budget dashboard for this profile. Manual
          transactions let us prove the budgeting engine before Plaid sync.
        </p>
      </div>
    </>
  );
}