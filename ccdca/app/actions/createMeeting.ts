'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createDiscordScheduledEvent } from "@/lib/discordEventClient";

export async function createMeeting(formData: FormData) {
  // 1. Sprawdzamy, kto to klika (Security First!)
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień! Tylko Magnificencja może to robić.");
  }

  // 2. Pobieramy dane z formularza
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const section = formData.get("section") as string || 'other';
  const date = formData.get("date") as string; // Format yyyy-mm-ddThh:mm
  const location = formData.get("location") as string;

  // 3. Generujemy unikalny kod do QR (np. 6 losowych znaków)
  // To będzie "hasło" w linku, np. twojastrona.pl/verify/x7z9q2
  const secretCode = Math.random().toString(36).substring(2, 8).toUpperCase();

  // 4. Zapisujemy w Supabase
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
      // discord_event_id: null (na razie puste)
    })
    .select()
    .single();

  if (error) { /* handle error */ }

  // B. Wywołujemy Discord API
  // Przekazujemy dane spotkania
  const discordEventId = await createDiscordScheduledEvent({
    title,
    description,
    date: new Date(date).toISOString(),
    location,
    section
  });

  // C. Jeśli udało się utworzyć wydarzenie na Discordzie -> Zapisz jego ID w bazie
  if (discordEventId) {
    await supabaseAdmin
      .from('meetings')
      .update({ discord_event_id: discordEventId })
      .eq('id', meeting.id);
  }

  revalidatePath('/');
  redirect(`/meet/${meeting.id}`);
}