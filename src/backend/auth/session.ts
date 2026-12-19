import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE_NAME,
  createDbSession,
  deleteDbSessionByCookie,
  getUserFromSessionCookie,
  type SafeUser,
} from "./tokens";

export { SESSION_COOKIE_NAME, type SafeUser };

function cookieBaseOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
}

export async function createSession(userId: number): Promise<string> {
  const { sessionId, signedCookieValue, expiresAt } = await createDbSession(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signedCookieValue, {
    ...cookieBaseOptions(),
    expires: expiresAt,
  });

  return sessionId;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  await deleteDbSessionByCookie(cookieValue);
  // Mirror cookie attributes so browsers reliably clear the cookie across paths.
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    ...cookieBaseOptions(),
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getUserFromSessionCookie(cookieValue);
}

export async function requireAuth(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
