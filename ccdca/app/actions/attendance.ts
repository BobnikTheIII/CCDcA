"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { getMeeting, isPresent } from "@/lib/meetings";
import { supabaseAdmin } from "@/lib/supabaseClient";

/** Wpisuje zalogowaną osobę na listę. Wymaga kodu z QR, samo ID spotkania nie wystarczy. */
export async function confirmAttendance(formData: FormData) {
  const session = await getSession();
  if (!session?.user) throw new Error("Musisz być zalogowany!");

  const code = String(formData.get("code"));
  const meeting = await getMeeting("secret_code", code);
  if (!meeting) throw new Error("Nieprawidłowy kod spotkania.");

  if (!(await isPresent(session.user.id, meeting.id))) {
    const { error } = await supabaseAdmin.from("attendance").insert({
      user_id: session.user.id,
      meeting_id: meeting.id,
      scanned_at: new Date().toISOString(),
    });
    if (error) {
      console.error("Błąd zapisu obecności:", error);
      throw new Error("Nie udało się zapisać obecności. Spróbuj ponownie.");
    }
  }

  revalidatePath(`/verify/${code}`);
}
