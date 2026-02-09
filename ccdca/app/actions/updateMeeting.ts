'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { modifyDiscordScheduledEvent } from "@/lib/discordEventClient";

export async function updateMeeting(formData: FormData) {
  // 1. Security Check
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień!");
  }

  // 2. Pobieramy dane
const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const section = formData.get("section") as string || 'other';
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;
  const location = formData.get("location") as string;

  // 1. POBIERAMY OBECNE DANE (żeby mieć discord_event_id)
  const { data: currentMeeting } = await supabaseAdmin
    .from('meetings')
    .select('discord_event_id')
    .eq('id', id)
    .single();

  // 2. AKTUALIZACJA W BAZIE (Supabase)
  const { error } = await supabaseAdmin
    .from('meetings')
    .update({
      title,
      description,
      date: new Date(date).toISOString(),
      location,
      section, // Sekcja też może się zmienić!
    })
    .eq('id', id);

  if (error) {
    throw new Error("Błąd bazy danych");
  }

  // 3. SYNCHRONIZACJA Z DISCORDEM
  if (currentMeeting?.discord_event_id) {
    // Nie czekamy na Discorda (fire and forget), żeby strona działała szybciej
    // lub dajemy await, jeśli chcemy mieć pewność.
    await modifyDiscordScheduledEvent(currentMeeting.discord_event_id, {
      title,
      description,
      date,
      location,
      section
    });
  }

  // 4. Czyścimy cache (żeby stare dane nie wisiały) i wracamy
  revalidatePath('/'); 
  revalidatePath(`/meet/${id}`);
  revalidatePath('/meet');
  
  redirect('/meet'); // Wracamy do listy spotkań
}