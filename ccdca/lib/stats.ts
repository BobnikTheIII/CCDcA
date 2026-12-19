import { SECTIONS, toSectionKey, type SectionKey } from "./sections.ts";
import type { MeetingWithCount } from "./types.ts";

export type SectionCounts = Record<SectionKey, number>;

/** Ile razy występuje każda sekcja. */
export function countBySection(sections: (string | null | undefined)[]): SectionCounts {
  const counts = Object.fromEntries(Object.keys(SECTIONS).map((key) => [key, 0])) as SectionCounts;
  for (const section of sections) counts[toSectionKey(section)]++;
  return counts;
}

export interface SectionSummary {
  meetings: MeetingWithCount[];
  total: number;
  avg: string;
  max: number;
}

export function attendanceCount(meeting: MeetingWithCount): number {
  return meeting.attendance[0]?.count ?? 0;
}

/** Podsumowanie frekwencji sekcji albo null, gdy nie miała spotkań. */
export function summarizeSection(
  meetings: MeetingWithCount[],
  section: SectionKey
): SectionSummary | null {
  const own = meetings.filter((m) => m.section === section);
  if (own.length === 0) return null;

  const counts = own.map(attendanceCount);
  const total = counts.reduce((a, b) => a + b, 0);
  return { meetings: own, total, avg: (total / own.length).toFixed(1), max: Math.max(...counts) };
}

export interface AttendanceWithUser {
  user_id: string;
  users: { username: string; avatar_url: string | null } | null;
}

export interface LeaderboardItem {
  rank: number;
  username: string;
  avatar: string | null;
  count: number;
}

/** Najaktywniejsi członkowie koła. */
export function buildLeaderboard(entries: AttendanceWithUser[], limit = 7): LeaderboardItem[] {
  const byUser = new Map<string, { count: number; user: AttendanceWithUser["users"] }>();
  for (const { user_id, users } of entries) {
    const item = byUser.get(user_id) ?? { count: 0, user: users };
    item.count++;
    byUser.set(user_id, item);
  }
  return [...byUser.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(({ count, user }, index) => ({
      rank: index + 1,
      username: user?.username || "Nieznany",
      avatar: user?.avatar_url ?? null,
      count,
    }));
}
