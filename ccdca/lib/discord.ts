import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSectionStyle } from "@/lib/sections";
import type { MeetingInput } from "@/lib/meetingForm";

// Wydarzenia na serwerze Discord. Awaria Discorda nie może zablokować pracy z bazą,
// dlatego te funkcje logują błędy zamiast je rzucać.

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

const EVENT_DURATION_MS = 3 * 60 * 60 * 1000;
const GUILD_ONLY = 2; // privacy_level
const EXTERNAL = 3; // entity_type: wydarzenie poza kanałami Discorda

async function callEvents(method: "POST" | "PATCH" | "DELETE", eventId = "", payload?: object) {
  if (!BOT_TOKEN || !GUILD_ID) {
    console.warn("Brak konfiguracji Discorda (DISCORD_BOT_TOKEN, DISCORD_GUILD_ID).");
    return null;
  }

  try {
    const response = await fetch(
      `https://discord.com/api/v10/guilds/${GUILD_ID}/scheduled-events${eventId && `/${eventId}`}`,
      {
        method,
        headers: {
          Authorization: `Bot ${BOT_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: payload && JSON.stringify(payload),
      }
    );
    if (response.ok) return response;
    console.error(`Discord ${method} wydarzenia: HTTP ${response.status}`, await response.text());
  } catch (error) {
    console.error(`Błąd połączenia z Discord API (${method}):`, error);
  }
  return null;
}

/** Okładka sekcji z folderu public w formacie, jakiego wymaga Discord. */
async function loadCover(imageUrl: string): Promise<string | null> {
  try {
    const file = await readFile(path.join(process.cwd(), "public", imageUrl));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch (error) {
    console.error("Nie udało się wczytać okładki wydarzenia:", error);
    return null;
  }
}

async function toEventPayload(meeting: MeetingInput) {
  const style = getSectionStyle(meeting.section);
  const start = new Date(meeting.date);
  const sectionLine = `Sekcja: ${style.label}`;

  return {
    name: meeting.title,
    description: meeting.description ? `${meeting.description}\n\n${sectionLine}` : sectionLine,
    scheduled_start_time: start.toISOString(),
    scheduled_end_time: new Date(start.getTime() + EVENT_DURATION_MS).toISOString(),
    entity_metadata: { location: meeting.location || "Discord / Nieznane" },
    image: await loadCover(style.imageUrl),
  };
}

/** Tworzy wydarzenie i zwraca jego ID, a przy błędzie null. */
export async function createDiscordEvent(meeting: MeetingInput): Promise<string | null> {
  const response = await callEvents("POST", "", {
    ...(await toEventPayload(meeting)),
    privacy_level: GUILD_ONLY,
    entity_type: EXTERNAL,
  });
  return response ? (await response.json()).id : null;
}

export async function updateDiscordEvent(eventId: string, meeting: MeetingInput) {
  await callEvents("PATCH", eventId, await toEventPayload(meeting));
}

export async function deleteDiscordEvent(eventId: string) {
  await callEvents("DELETE", eventId);
}
