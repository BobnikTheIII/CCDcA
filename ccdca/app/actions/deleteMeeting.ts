'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { deleteDiscordScheduledEvent } from "@/lib/discordEventClient";

export async function deleteMeeting(formData: FormData) {
  // check sesji
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień!");
  }

  const id = formData.get("id") as string;

  // pobor info z dc
  const { data: meeting } = await supabaseAdmin
    .from('meetings')
    .select('discord_event_id')
    .eq('id', id)
    .single();

  // wybombienie z dc
  if (meeting?.discord_event_id) {
    await deleteDiscordScheduledEvent(meeting.discord_event_id);
  }

  // wybombienie z bazy
  const { error } = await supabaseAdmin
    .from('meetings')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error("Nie udało się usunąć spotkania.");
  }
  // tzw. wloski manewr
  revalidatePath('/');
  revalidatePath('/meet');
  redirect('/meet');
}