"use client";

import { logout } from "@/app/(auth)/actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="text-white/70 hover:text-white text-sm transition"
      >
        Log out
      </button>
    </form>
  );
}
