"use server";

import { requireAdminAction } from "@/lib/auth";
import { countBySection, type SectionCounts } from "@/lib/stats";
import { supabaseAdmin } from "@/lib/supabaseClient";
import type { Meeting, User } from "@/lib/types";

export type MeetingSummary = Pick<Meeting, "id" | "title" | "date" | "section" | "location">;

export interface StudentStats {
  user: Pick<User, "username" | "avatar_url" | "discord_id">;
  totalAttendance: number;
  studentCounts: SectionCounts;
  meetingCounts: SectionCounts;
  history: MeetingSummary[];
}

export async function getStudentStats(userId: string): Promise<StudentStats | null> {
  await requireAdminAction();

  const [{ data: user }, { data: attendance }, { data: meetings }] = await Promise.all([
    supabaseAdmin
      .from("users")
      .select("username, avatar_url, discord_id")
      .eq("discord_id", userId)
      .maybeSingle(),
    supabaseAdmin
      .from("attendance")
      .select("scanned_at, meetings (id, title, date, section, location)")
      .eq("user_id", userId)
      .order("scanned_at", { ascending: false })
      .overrideTypes<{ meetings: MeetingSummary | null }[], { merge: false }>(),
    supabaseAdmin.from("meetings").select("section"),
  ]);

  if (!user || !attendance || !meetings) return null;

  return {
    user,
    totalAttendance: attendance.length,
    studentCounts: countBySection(attendance.map((a) => a.meetings?.section)),
    meetingCounts: countBySection(meetings.map((m) => m.section)),
    history: attendance.flatMap((a) => a.meetings ?? []),
  };
}
