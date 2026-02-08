'use server'

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { revalidatePath } from "next/cache";

export async function verifyAttendance(meetingId: string) {
  // 1. Pobierz sesję
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return { success: false, message: "Musisz być zalogowany!" };
  }

  const userId = (session.user as any).id; // ID z Discorda

  // 2. Sprawdź, czy już jest na liście (zabezpieczenie przed dublami)
  const { data: existing } = await supabaseAdmin
    .from('attendance')
    .select('id')
    .eq('user_id', userId)
    .eq('meeting_id', meetingId)
    .single();

  if (existing) {
    return { success: true, message: "Już jesteś na liście! 😎" };
  }

  // 3. Wpisz na listę
  const { error } = await supabaseAdmin
    .from('attendance')
    .insert({
      user_id: userId,
      meeting_id: meetingId,
      scanned_at: new Date().toISOString()
    });

  if (error) {
    console.error("Błąd zapisu obecności:", error);
    return { success: false, message: "Błąd bazy danych. Spróbuj ponownie." };
  }

  // Odśwież widok, żeby przycisk zmienił stan
  revalidatePath(`/verify`);
  
  return { success: true, message: "Obecność potwierdzona! ✅" };
}