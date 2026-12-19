// Kształt danych z Supabase

export interface Meeting {
  id: number | string;
  title: string;
  section: string | null;
  description: string | null;
  date: string;
  location: string | null;
  secret_code: string;
  created_by: string;
  is_active: boolean;
  discord_event_id: string | null;
}

export interface User {
  discord_id: string;
  username: string;
  avatar_url: string | null;
  role: string | null;
}

// select('*, attendance(count)') zwraca liczbę obecności jako [{ count }]
export type MeetingWithCount = Meeting & { attendance: { count: number }[] };
