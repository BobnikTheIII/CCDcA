import NextAuth, { NextAuthOptions } from "next-auth";
import DiscordProvider from "next-auth/providers/discord";
import { supabaseAdmin } from "@/lib/supabaseClient"; // Używamy Admina, żeby mieć pewność zapisu

export const authOptions: NextAuthOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: { params: { scope: 'identify email' } },
    }),
  ],
  callbacks: {
    // 1. AUTOMATYCZNY ZAPIS DO BAZY PRZY LOGOWANIU
    async signIn({ user, account }) {
      if (!user.email || !account) return false;

      // Upsert: Wstaw nowego lub zaktualizuj istniejącego
      const { error } = await supabaseAdmin
        .from('users')
        .upsert({
          discord_id: user.id,
          username: user.name || "Nieznany",
          avatar_url: user.image,
          last_seen: new Date().toISOString(),
          // UWAGA: Nie podajemy tu 'role'. 
          // Dzięki temu nowi dostaną default 'member', 
          // a starzy admini zachowają swoją rolę 'admin'.
        }, { onConflict: 'discord_id' })
        .select();

      if (error) {
        console.error("Błąd zapisu usera w bazie Supabase:", error);
        return false; // Nie wpuszczamy, jak baza nie działa
      }

      return true;
    },

    // 2. PRZEKAZANIE ROLI DO SESJI (FRONTENDU)
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub; // ID z tokena
        session.user.image = token.picture ?? undefined;

        // Pobieramy rolę z bazy danych, żeby mieć świeże info
        const { data: dbUser } = await supabaseAdmin
          .from('users')
          .select('role')
          .eq('discord_id', token.sub)
          .single();

        // Przypisujemy rolę do sesji (domyślnie member, jakby coś nie poszło)
        session.user.role = dbUser?.role || 'member';
      }
      return session;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    }
  }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };