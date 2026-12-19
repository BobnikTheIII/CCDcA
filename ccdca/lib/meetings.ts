import { supabaseAdmin } from "@/lib/supabaseClient";
import type { Meeting } from "@/lib/types";

/** Wszystkie spotkania, od najnowszego. */
export async function listMeetings(): Promise<Meeting[]> {
  const { data, error } = await supabaseAdmin
    .from("meetings")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw new Error(`Błąd pobierania spotkań: ${error.message}`);
  return data;
}

export async function getMeeting(
  column: "id" | "secret_code",
  value: string
): Promise<Meeting | null> {
  const { data } = await supabaseAdmin
    .from("meetings")
    .select("*")
    .eq(column, value)
    .maybeSingle();
  return data;
}

/** Czy użytkownik jest już na liście obecności. */
export async function isPresent(userId: string, meetingId: Meeting["id"]) {
  const { data } = await supabaseAdmin
    .from("attendance")
    .select("id")
    .eq("user_id", userId)
    .eq("meeting_id", meetingId)
    .limit(1);
  return !!data?.length;
}
