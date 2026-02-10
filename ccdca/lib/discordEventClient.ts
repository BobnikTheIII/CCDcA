import { getSectionStyle } from "@/lib/sections";
import { urlToBase64 } from "@/lib/discordImageConvert";

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

interface MeetingData {
  title: string;
  description: string;
  date: string;
  location: string;
  section: string;
}

// tworzenie

export async function createDiscordScheduledEvent(meeting: MeetingData) {
  if (!BOT_TOKEN || !GUILD_ID) {
    console.warn("Brak konfiguracji Discorda (GUILD_ID).");
    return null;
  }

  // czas trwania
  const startTime = new Date(meeting.date);
  const endTime = new Date(startTime.getTime() + 90 * 120000);

  const style = getSectionStyle(meeting.section);
  
  // discord jest wybredny ze zdjeciami to jest ponizszy konwert
  let imageBase64 = null;
  if (style.imageUrl) {
    imageBase64 = await urlToBase64(style.imageUrl);
  }

  // ladujemy dane na pake
  const payload = {
    name: meeting.title,
    description: meeting.description ? `${meeting.description}\n\nSekcja: ${style.label}` : `Sekcja: ${style.label}`,
    privacy_level: 2,
    scheduled_start_time: startTime.toISOString(),
    scheduled_end_time: endTime.toISOString(),
    entity_type: 3,
    entity_metadata: {
      location: meeting.location || "Discord / Nieznane"
    },
    image: imageBase64
  };

  try {
    const response = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/scheduled-events`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${BOT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("Błąd tworzenia wydarzenia Discord:", JSON.stringify(err, null, 2));
      return null;
    }

    const eventData = await response.json();
    console.log(`Utworzono wydarzenie Discord: ${eventData.id}`);
    
    return eventData.id;

  } catch (error) {
    console.error("Błąd połączenia z Discord API:", error);
    return null;
  }
}

// modyfikacja/update

export async function modifyDiscordScheduledEvent(eventId: string, meeting: MeetingData) {
  if (!BOT_TOKEN || !GUILD_ID) return;

  // czas (67)
  const startTime = new Date(meeting.date);
  const endTime = new Date(startTime.getTime() + 90 * 120000);
  
  const style = getSectionStyle(meeting.section);
  let imageBase64 = null;
  
  if (style.imageUrl) {
    imageBase64 = await urlToBase64(style.imageUrl);
  }

  const payload = {
    name: meeting.title,
    description: meeting.description ? `${meeting.description}\n\nSekcja: ${style.label}` : `Sekcja: ${style.label}`,
    scheduled_start_time: startTime.toISOString(),
    scheduled_end_time: endTime.toISOString(),
    entity_metadata: {
      location: meeting.location || "Discord / Nieznane"
    },
    image: imageBase64
  };

  try {
    const response = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/scheduled-events/${eventId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bot ${BOT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(" Błąd edycji Discord:", response.statusText);
    } else {
      console.log("Zaktualizowano wydarzenie Discord:", eventId);
    }
  } catch (error) {
    console.error("Błąd połączenia z Discord API (Edit):", error);
  }
}

// usuwanie

export async function deleteDiscordScheduledEvent(eventId: string) {
  if (!BOT_TOKEN || !GUILD_ID) return;

  try {
    const response = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/scheduled-events/${eventId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bot ${BOT_TOKEN}`,
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.warn("Wydarzenie już nie istnieje na Discordzie.");
      } else {
        console.error("Błąd usuwania Discord:", response.statusText);
      }
    } else {
      console.log("Usunięto wydarzenie Discord:", eventId);
    }
  } catch (error) {
    console.error("Błąd połączenia z Discord API (Delete):", error);
  }
}