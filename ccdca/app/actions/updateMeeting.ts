'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { modifyDiscordScheduledEvent } from "@/lib/discordEventClient";

export async function updateMeeting(formData: FormData) {
  //sesja check (mam nadzieje ze wszyscy zdali)
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień!");
  }

  // dane dane dane dane dane
  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const section = formData.get("section") as string || 'other';
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;
  const location = formData.get("location") as string;

  const { data: currentMeeting } = await supabaseAdmin
    .from('meetings')
    .select('discord_event_id')
    .eq('id', id)
    .single();

  // wysylka na baze
  const { error } = await supabaseAdmin
    .from('meetings')
    .update({
      title,
      description,
      date: new Date(date).toISOString(),
      location,
      section,
    })
    .eq('id', id);

  if (error) {
    throw new Error("Błąd bazy danych");
  }

  // synchro z dc
  if (currentMeeting?.discord_event_id) {
    await modifyDiscordScheduledEvent(currentMeeting.discord_event_id, {
      title,
      description,
      date,
      location,
      section
    });
  }

  // wloski manewr, btw ale leci banger od 3DG, klasyczek "animal i have become", dawno nie slyszalem, siedzi mocno pzdr
  revalidatePath('/'); 
  revalidatePath(`/meet/${id}`);
  revalidatePath('/meet');
  
  redirect('/meet');
}