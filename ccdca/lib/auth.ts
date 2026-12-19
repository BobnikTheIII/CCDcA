import { getServerSession, type NextAuthOptions } from "next-auth";
import DiscordProvider from "next-auth/providers/discord";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabaseClient";

export const authOptions: NextAuthOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: { params: { scope: "identify email" } },
    }),
  ],
  callbacks: {
    // zapisanie biednego studenta do naszej bazy bezpowrotnie, mamy wszystkie jego dane
    async signIn({ user, account }) {
      if (!user.email || !account) return false;

      const { error } = await supabaseAdmin.from("users").upsert(
        {
          discord_id: user.id,
          username: user.name || "Nieznany",
          avatar_url: user.image,
          last_seen: new Date().toISOString(),
        },
        { onConflict: "discord_id" }
      );

      if (error) {
        console.error("Błąd zapisu usera w bazie Supabase:", error);
        return false;
      }
      return true;
    },

    // Rola czytana z bazy przy każdym żądaniu, więc odebranie admina działa od razu
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.image = token.picture ?? undefined;

        const { data: dbUser } = await supabaseAdmin
          .from("users")
          .select("role")
          .eq("discord_id", token.sub)
          .maybeSingle();

        session.user.role = dbUser?.role || "member";
      }
      return session;
    },
  },
};

export function getSession() {
  return getServerSession(authOptions);
}

/** Sesja admina albo null. */
export async function getAdminSession() {
  const session = await getSession();
  return session?.user?.role === "admin" ? session : null;
}

/** Dla stron: kto nie jest adminem, wraca na stronę główną. */
export async function requireAdminPage() {
  return (await getAdminSession()) ?? redirect("/");
}

/** Dla akcji serwera: każda akcja to publiczny endpoint, więc musi sama sprawdzić uprawnienia. */
export async function requireAdminAction() {
  const session = await getAdminSession();
  if (!session) throw new Error("Brak uprawnień! Tylko Magnificencja może to robić.");
  return session;
}
