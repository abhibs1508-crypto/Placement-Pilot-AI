import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  firebaseUid: string;
  email: string;
  name: string | null;
  fullName: string | null;
  avatar: string | null;
  role: string;
}

export async function auth(): Promise<{ user: SessionUser } | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("pp_session");
    if (!sessionCookie || !sessionCookie.value) {
      return null;
    }
    const user = JSON.parse(sessionCookie.value) as SessionUser;
    return { user };
  } catch (error) {
    return null;
  }
}

// Dummy compatibility exports for legacy NextAuth references
export const handlers = {
  GET: async () => new Response("Legacy NextAuth API route disabled."),
  POST: async () => new Response("Legacy NextAuth API route disabled."),
};

export async function signIn(...args: any[]) {
  return { success: true };
}

export async function signOut(...args: any[]) {
  return { success: true };
}

export const authConfig: any = {
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
};
