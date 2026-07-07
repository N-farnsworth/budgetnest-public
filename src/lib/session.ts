import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  householdId?: string;
  loggedInAt?: number;
}

const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: "budgetnest-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "strict" as const,
  },
  ttl: 60 * 60 * 24, // 24 hours
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
