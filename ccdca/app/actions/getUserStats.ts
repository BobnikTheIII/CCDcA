'use server'

import { supabaseAdmin } from "@/lib/supabaseClient";

export async function getUserStats(userId: string) {
  // pobor danych
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('username, avatar_url, discord_id')
    .eq('discord_id', userId)
    .single();

  const { data: attendance } = await supabaseAdmin
    .from('attendance')
    .select(`
      scanned_at,
      meetings (
        id, title, date, section, location
      )
    `)
    .eq('user_id', userId)
    .order('scanned_at', { ascending: false });

  const { data: allMeetings } = await supabaseAdmin
    .from('meetings')
    .select('section');

  if (!attendance || !user || !allMeetings) return null;

  // wyliczanie statystyk
  const totalAttendance = attendance.length;
  
  const studentStats: Record<string, number> = { aegis: 0, node: 0, connect: 0, other: 0 };
  attendance.forEach((entry: any) => {
    const sec = entry.meetings?.section || 'other';
    if (studentStats[sec] !== undefined) studentStats[sec]++;
    else studentStats['other']++;
  });

  const globalStats: Record<string, number> = { aegis: 0, node: 0, connect: 0, other: 0 };
  allMeetings.forEach((m: any) => {
    const sec = m.section || 'other';
    if (globalStats[sec] !== undefined) globalStats[sec]++;
    else globalStats['other']++;
  });

  return {
    user,
    totalAttendance,
    studentStats,
    globalStats,
    history: attendance.map((a: any) => ({
      scanned_at: a.scanned_at,
      meeting: a.meetings
    }))
  };
}