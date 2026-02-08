'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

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
  const { data, error } = await supabaseAdmin
    .from('meetings')
    .insert({
      title,
      description,
      section,
      date: new Date(date).toISOString(), // Konwersja daty dla PostgreSQL
      location,
      secret_code: secretCode,
      created_by: (session.user as any).id,
      is_active: true
    })
    .select()
    .single();

  if (error) {
    console.error("Błąd bazy:", error);
    throw new Error("Nie udało się utworzyć spotkania.");
  }

  // 5. (Opcjonalnie) Tu w przyszłości wstawimy kod Bota Discorda!
  // await createDiscordEvent(...)

  // 6. Odświeżamy cache i przekierowujemy do szczegółów spotkania
  revalidatePath('/'); // Odśwież dashboard
  redirect(`/meet/${data.id}`); // Przekieruj do nowej strony spotkania
}