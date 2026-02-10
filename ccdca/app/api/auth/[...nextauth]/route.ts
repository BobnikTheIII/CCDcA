import NextAuth, { NextAuthOptions } from "next-auth";
import DiscordProvider from "next-auth/providers/discord";
import { supabaseAdmin } from "@/lib/supabaseClient";

export const authOptions: NextAuthOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: { params: { scope: 'identify email' } },
    }),
  ],
  callbacks: {
    // zapisanie biednego studenta do naszej bazy bezpowrotnie, mamy wszystkie jego dane
    async signIn({ user, account }) {
      if (!user.email || !account) return false;

      const { error } = await supabaseAdmin
        .from('users')
        .upsert({
          discord_id: user.id,
          username: user.name || "Nieznany",
          avatar_url: user.image,
          last_seen: new Date().toISOString(),
        }, { onConflict: 'discord_id' })
        .select();

        // jak juz ktos tutaj jest, to warto aby od czasu do czasu popatrzec sobie na baze czy nikt admina dodatkowo nie ma

      if (error) {
        console.error("Błąd zapisu usera w bazie Supabase:", error);
        return false;
      }

      return true;
    },

    // rola w sesji, zonglowanie uprawnieniami w biegu
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.image = token.picture ?? undefined;

        const { data: dbUser } = await supabaseAdmin
          .from('users')
          .select('role')
          .eq('discord_id', token.sub)
          .single();

        // lekki check zeby byl member na nowych uzytkownikach, moze bezpieczenstwo zwiekszy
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