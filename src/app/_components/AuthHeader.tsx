import { getSession } from "@/lib/session";
import { LogoutButton } from "./LogoutButton";

export async function AuthHeader() {
  const session = await getSession();

  if (!session.householdId) {
    return null;
  }

  return (
    <header className="flex items-center justify-end bg-slate-950 px-6 py-3">
      <LogoutButton />
    </header>
  );
}
