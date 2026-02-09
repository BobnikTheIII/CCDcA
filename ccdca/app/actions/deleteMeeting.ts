'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { deleteDiscordScheduledEvent } from "@/lib/discordEventClient";

export async function deleteMeeting(formData: FormData) {
  // 1. Sprawdzamy uprawnienia (Tylko Admin!)
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień!");
  }

  const id = formData.get("id") as string;

  // 1. POBIERZ ID WYDARZENIA DISCORD
  const { data: meeting } = await supabaseAdmin
    .from('meetings')
    .select('discord_event_id')
    .eq('id', id)
    .single();

  // 2. USUŃ Z DISCORDA (jeśli istnieje)
  if (meeting?.discord_event_id) {
    await deleteDiscordScheduledEvent(meeting.discord_event_id);
  }

  // 3. USUŃ Z BAZY SUPABASE
  const { error } = await supabaseAdmin
    .from('meetings')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error("Nie udało się usunąć spotkania.");
  }
  // 3. Czyścimy cache i przekierowujemy
  revalidatePath('/');
  revalidatePath('/meet');
  redirect('/meet');
}