"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminAction } from "@/lib/auth";
import { createDiscordEvent, deleteDiscordEvent, updateDiscordEvent } from "@/lib/discord";
import { parseMeetingForm } from "@/lib/meetingForm";
import { getMeeting } from "@/lib/meetings";
import { supabaseAdmin } from "@/lib/supabaseClient";

// Kod z linku QR; kto go zna, może się wpisać na listę
function generateSecretCode(length = 6) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join("");
}

export async function createMeeting(formData: FormData) {
  const session = await requireAdminAction();
  const input = parseMeetingForm(formData);

  const { data: meeting, error } = await supabaseAdmin
    .from("meetings")
    .insert({
      ...input,
      secret_code: generateSecretCode(),
      created_by: session.user.id,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error("Błąd zapisu spotkania:", error);
    throw new Error("Nie udało się utworzyć spotkania.");
  }

  // ID wydarzenia przydaje się potem do edycji i usuwania
  const discordEventId = await createDiscordEvent(input);
  if (discordEventId) {
    await supabaseAdmin
      .from("meetings")
      .update({ discord_event_id: discordEventId })
      .eq("id", meeting.id);
  }

  revalidatePath("/meet");
  redirect(`/meet/${meeting.id}`);
}

export async function updateMeeting(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id"));
  const input = parseMeetingForm(formData);

  const meeting = await getMeeting("id", id);
  if (!meeting) throw new Error("Nie ma takiego spotkania.");

  const { error } = await supabaseAdmin.from("meetings").update(input).eq("id", id);
  if (error) {
    console.error("Błąd edycji spotkania:", error);
    throw new Error("Nie udało się zapisać zmian.");
  }

  if (meeting.discord_event_id) {
    await updateDiscordEvent(meeting.discord_event_id, input);
  }

  revalidatePath(`/meet/${id}`);
  revalidatePath("/meet");
  redirect("/meet");
}

export async function deleteMeeting(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id"));
  const meeting = await getMeeting("id", id);

  const { error } = await supabaseAdmin.from("meetings").delete().eq("id", id);
  if (error) {
    console.error("Błąd usuwania spotkania:", error);
    throw new Error("Nie udało się usunąć spotkania.");
  }

  // Dopiero gdy spotkanie zniknęło z bazy
  if (meeting?.discord_event_id) {
    await deleteDiscordEvent(meeting.discord_event_id);
  }

  revalidatePath("/meet");
  redirect("/meet");
}
