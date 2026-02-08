'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function deleteMeeting(formData: FormData) {
  // 1. Sprawdzamy uprawnienia (Tylko Admin!)
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') {
    throw new Error("Brak uprawnień!");
  }

  const id = formData.get("id") as string;

  // 2. Usuwamy z bazy
  // Dzięki ON DELETE CASCADE w SQL, to usunie też automatycznie listę obecności!
  const { error } = await supabaseAdmin
    .from('meetings')
    .delete()
    .eq('id', id);

  if (error) {
    console.error("Błąd usuwania:", error);
    throw new Error("Nie udało się usunąć spotkania.");
  }

  // 3. Czyścimy cache i przekierowujemy
  revalidatePath('/');
  revalidatePath('/meet');
  redirect('/meet');
}