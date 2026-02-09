import { getSectionStyle } from "@/lib/sections";
import { urlToBase64 } from "@/lib/discordImageConvert";

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

interface MeetingData {
  title: string;
  description: string;
  date: string; // ISO String
  location: string;
  section: string;
}

export async function createDiscordScheduledEvent(meeting: MeetingData) {
  if (!BOT_TOKEN || !GUILD_ID) {
    console.warn("Brak konfiguracji Discorda (GUILD_ID).");
    return null;
  }

  // 1. Obliczamy czas zakończenia (Wymagane przez Discorda)
  const startTime = new Date(meeting.date);
  const endTime = new Date(startTime.getTime() + 90 * 120000);

  // 2. Pobieramy style i zdjęcie dla sekcji
  const style = getSectionStyle(meeting.section);
  
  // 3. Konwertujemy zdjęcie na Base64 (wymagane przez API)
  let imageBase64 = null;
  if (style.imageUrl) {
    imageBase64 = await urlToBase64(style.imageUrl);
  }

  // 4. Budujemy Payload
  const payload = {
    name: meeting.title,
    description: meeting.description ? `${meeting.description}\n\nSekcja: ${style.label}` : `Sekcja: ${style.label}`,
    privacy_level: 2, // GUILD_ONLY
    scheduled_start_time: startTime.toISOString(),
    scheduled_end_time: endTime.toISOString(),
    entity_type: 3, // EXTERNAL (Wymaga podania lokalizacji tekstowej)
    entity_metadata: {
      location: meeting.location || "Discord / Nieznane"
    },
    image: imageBase64 // Tu wchodzi nasz długi ciąg znaków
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
    
    return eventData.id; // Zwracamy ID wydarzenia (zapiszemy je w bazie!)

  } catch (error) {
    console.error("Błąd połączenia z Discord API:", error);
    return null;
  }
}

export async function modifyDiscordScheduledEvent(eventId: string, meeting: MeetingData) {
  if (!BOT_TOKEN || !GUILD_ID) return;

  // Logika czasu i zdjęcia (identyczna jak przy tworzeniu)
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
    image: imageBase64 // Zaktualizuje tło jeśli zmieniła się sekcja
  };

  try {
    const response = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/scheduled-events/${eventId}`, {
      method: 'PATCH', // <--- WAŻNE: Metoda PATCH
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

// 2. USUWANIE WYDARZENIA
export async function deleteDiscordScheduledEvent(eventId: string) {
  if (!BOT_TOKEN || !GUILD_ID) return;

  try {
    const response = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/scheduled-events/${eventId}`, {
      method: 'DELETE', // <--- WAŻNE: Metoda DELETE
      headers: {
        'Authorization': `Bot ${BOT_TOKEN}`,
      },
    });

    if (!response.ok) {
      // 404 oznacza, że ktoś już usunął ręcznie, więc to nie błąd krytyczny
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