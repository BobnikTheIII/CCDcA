'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function updateMeeting(formData: FormData) {
  // 1. Security Check
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień!");
  }

  // 2. Pobieramy dane
  const id = formData.get("id") as string; // ID ukryjemy w formularzu
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const section = formData.get("section") as string || 'other';
  const date = formData.get("date") as string;
  const location = formData.get("location") as string;

  // 3. Update w Supabase
  const { error } = await supabaseAdmin
    .from('meetings')
    .update({
      title,
      description,
      section,
      date: new Date(date).toISOString(),
      location,
    })
    .eq('id', id);

  if (error) {
    console.error("Błąd aktualizacji:", error);
    throw new Error("Nie udało się zaktualizować spotkania.");
  }

  // 4. Czyścimy cache (żeby stare dane nie wisiały) i wracamy
  revalidatePath('/'); 
  revalidatePath(`/meet/${id}`);
  revalidatePath('/meet');
  
  redirect('/meet'); // Wracamy do listy spotkań
}