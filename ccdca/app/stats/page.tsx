import Link from "next/link";
import ActivityLog, { type ActivityEntry } from "@/components/stats/ActivityLog";
import Leaderboard from "@/components/stats/Leaderboard";
import SectionColumn from "@/components/stats/SectionColumn";
import StatCard from "@/components/stats/StatCard";
import StudentLookup from "@/components/stats/StudentLookup";
import { requireAdminPage } from "@/lib/auth";
import { CLUB_SECTIONS, SECTIONS } from "@/lib/sections";
import { buildLeaderboard, summarizeSection, type AttendanceWithUser } from "@/lib/stats";
import { fetchAllRows, supabaseAdmin } from "@/lib/supabaseClient";
import type { MeetingWithCount } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadStats() {
  const [{ data: users }, { data: meetings }, { data: attendance }, { data: recent }] =
    await Promise.all([
      supabaseAdmin.from("users").select("discord_id, username").order("username"),
      supabaseAdmin
        .from("meetings")
        .select("*, attendance(count)")
        .order("date", { ascending: false })
        .overrideTypes<MeetingWithCount[], { merge: false }>(),
      fetchAllRows<AttendanceWithUser>((from, to) =>
        supabaseAdmin
          .from("attendance")
          .select("user_id, users(username, avatar_url)")
          .order("id")
          .range(from, to)
          .overrideTypes<AttendanceWithUser[], { merge: false }>()
      ),
      supabaseAdmin
        .from("attendance")
        .select("scanned_at, users(username, avatar_url), meetings(title, section)")
        .order("scanned_at", { ascending: false })
        .limit(10)
        .overrideTypes<ActivityEntry[], { merge: false }>(),
    ]);

  return { users: users ?? [], meetings: meetings ?? [], attendance, recent: recent ?? [] };
}

export default async function StatsPage() {
  await requireAdminPage();
  const { users, meetings, attendance, recent } = await loadStats();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <Link href="/" className="text-indigo-400 hover:text-indigo-300 mb-8 block transition">← Wróć do panelu</Link>
        <h1 className="text-4xl font-bold text-white mb-12">Centrum Statystyk</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <StatCard icon="👤" label="Członkowie" value={users.length} sub="Zarejestrowani" style={SECTIONS.aegis} />
          <StatCard icon="✅" label="Frekwencja" value={attendance.length} sub="Wszystkie obecności" style={SECTIONS.node} />
          <StatCard icon="📅" label="Spotkania" value={meetings.length} sub="Zorganizowane" style={SECTIONS.connect} />
        </div>

        <h2 className="text-2xl font-bold text-white mb-6">Aktywność sekcji:</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {CLUB_SECTIONS.map((key) => (
            <SectionColumn key={key} summary={summarizeSection(meetings, key)} style={SECTIONS[key]} />
          ))}
        </div>

        {/* wielki brat simulator (podglad obecnosci studenta) */}
        <div className="mb-16">
          <StudentLookup users={users} />
        </div>

        <Leaderboard data={buildLeaderboard(attendance)} />

        <div className="mt-16">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            Ostatnie logi aktywności
          </h2>
          <ActivityLog entries={recent} />
        </div>
      </div>
    </div>
  );
}
