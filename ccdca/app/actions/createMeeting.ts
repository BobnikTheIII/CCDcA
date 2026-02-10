'use server'
// dobra tutaj jest niezła jazda jak sie to czyta, także conieco pokomentuje te pliki
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createDiscordScheduledEvent } from "@/lib/discordEventClient";

export async function createMeeting(formData: FormData) {
  //sprawdzanko sesji
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień! Tylko Magnificencja może to robić.");
  }

  // dane dane dane, btw wczroaj dc oglosil ze masz dowody wysylac xd
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const section = formData.get("section") as string || 'other';
  const date = formData.get("date") as string;
  const location = formData.get("location") as string;

  // generowanie id obecnosci do spotkania
  const secretCode = Math.random().toString(36).substring(2, 8).toUpperCase();

  // wysylka na baze danych
const { data: meeting, error } = await supabaseAdmin
    .from('meetings')
    .insert({
      title,
      section,
      description,
      date: new Date(date).toISOString(),
      location,
      secret_code: secretCode,
      created_by: (session.user as any).id,
      is_active: true
    })
    .select()
    .single();

  if (error) { /* nie ma błędu xD */ }

  // tutaj wysylka na bota do dc
  const discordEventId = await createDiscordScheduledEvent({
    title,
    description,
    date: new Date(date).toISOString(),
    location,
    section
  });

  // if dziala, to zapisz id spotkania, przydaje sie potem do edycji, usuwania
  if (discordEventId) {
    await supabaseAdmin
      .from('meetings')
      .update({ discord_event_id: discordEventId })
      .eq('id', meeting.id);
  }

  revalidatePath('/');
  redirect(`/meet/${meeting.id}`);
}