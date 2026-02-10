import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import Link from "next/link";
import { redirect } from "next/navigation";
import UserStatsLookup from "@/components/StatsLookup";
import { SECTIONS } from "@/lib/sections";
import AttendanceChart from "@/components/AttendanceChart";

export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') redirect("/");

  const trash = {
    bluetrash: 'text-blue-500',
    bgbluetrash: 'border-blue-900/50',
    redtrash: 'text-orange-500',
    bgredtrash: 'border-orange-900/50',
    greentrash: 'text-emerald-500',
    bggreentrash: 'border-emerald-900/50',
  };

  const [
    { count: usersCount },
    { count: meetingsCount },
    { count: attendanceCount },
    { data: allUsers },
    { data: meetingsWithStats },
    { data: leaderboard },
    { data: recentActivity }
  ] = await Promise.all([
    supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('meetings').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('attendance').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('users').select('discord_id, username').order('username'),
    
    supabaseAdmin
      .from('meetings')
      .select('*, attendance(count)')
      .order('date', { ascending: false }),

    supabaseAdmin
      .from('attendance')
      .select('user_id'),

    supabaseAdmin
      .from('attendance')
      .select('scanned_at, users(username, avatar_url), meetings(title, section)')
      .order('scanned_at', { ascending: false })
      .limit(10)
  ]);

  const sectionsData = {
    aegis: processSectionStats(meetingsWithStats || [], 'aegis'),
    node: processSectionStats(meetingsWithStats || [], 'node'),
    connect: processSectionStats(meetingsWithStats || [], 'connect'),
  };

  const { data: rawAttendance } = await supabaseAdmin
    .from('attendance')
    .select('user_id, users(username, avatar_url, discord_id)');

  const pointsMap: Record<string, { count: number, user: any }> = {};
  
  rawAttendance?.forEach((entry: any) => {
    const uid = entry.user_id;
    if (!pointsMap[uid]) {
      pointsMap[uid] = { count: 0, user: entry.users };
    }
    pointsMap[uid].count++;
  });

  const leaderboardData = Object.values(pointsMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 7)
    .map((item, index) => ({
      rank: index + 1,
      username: item.user?.username || 'Nieznany',
      avatar: item.user?.avatar_url,
      count: item.count
    }));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        
        <Link href="/" className="text-indigo-400 hover:text-indigo-300 mb-8 block transition">← Wróć do panelu</Link>
        <h1 className="text-4xl font-bold text-white mb-12">Centrum Statystyk</h1>

        {/* kfaelki podsumowania */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <StatCard icon="👤" label="Członkowie" value={usersCount || 0} sub="Zarejestrowani" color={SECTIONS.aegis.color} border={SECTIONS.aegis.borderColor} />
          <StatCard icon="✅" label="Frekwencja" value={attendanceCount || 0} sub="Wszystkie obecności" color={SECTIONS.node.color} border={SECTIONS.node.borderColor} />
          <StatCard icon="📅" label="Spotkania" value={meetingsCount || 0} sub="Zorganizowane" color={SECTIONS.connect.color} border={SECTIONS.connect.borderColor} />
        </div>

        {/* sekcje kola */}
        <h2 className="text-2xl font-bold text-white mb-6">Aktywność sekcji:</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <SectionColumn data={sectionsData.aegis} config={SECTIONS.aegis} />
          <SectionColumn data={sectionsData.node} config={SECTIONS.node} />
          <SectionColumn data={sectionsData.connect} config={SECTIONS.connect} />
        </div>
          
        {/* wielki brat simulator (podglad obecnosci studenta) */}
        <div className="mb-16">
            <UserStatsLookup users={allUsers || []} />
        </div>

        {/* ranking */}
        <AttendanceChart data={leaderboardData} />

        {/* logi */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            Ostatnie logi aktywności
          </h2>
          
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-800 bg-slate-950/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <div className="col-span-4 md:col-span-3">Użytkownik</div>
              <div className="col-span-4 md:col-span-6">Wydarzenie</div>
              <div className="col-span-4 md:col-span-3 text-right">Czas</div>
            </div>

            {/* logi logi kłody pod nogi */}
            <div className="divide-y divide-slate-800">
              {recentActivity?.map((entry: any, index: number) => {
                const secConfig = SECTIONS[entry.meetings?.section as keyof typeof SECTIONS] || SECTIONS.all;
                const accentColor = secConfig.hex || '#64748b';

                return (
                  <div key={index} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-800/50 transition duration-200 group">
                    
                    <div className="col-span-4 md:col-span-3 flex items-center gap-3">
                      {entry.users?.avatar_url ? (
                        <img 
                          src={entry.users.avatar_url} 
                          alt="avatar" 
                          className="w-10 h-10 rounded-full border border-slate-700 shadow-sm"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold text-slate-400 border border-slate-700">
                          {entry.users?.username?.charAt(0) || "?"}
                        </div>
                      )}
                      <div>
                        <span className="block font-bold text-white text-sm truncate">
                          {entry.users?.username || "Nieznany"}
                        </span>
                        <span className="block text-xs text-slate-500">
                          Potwierdził(a) obecność
                        </span>
                      </div>
                    </div>

                    <div className="col-span-4 md:col-span-6 flex flex-col md:flex-row md:items-center gap-2">
                      {/* ozdubki pierdolety (gepetton to robił) */}
                      <span 
                        className="inline-block w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-slate-700/50"
                        style={{ 
                          backgroundColor: `${accentColor}15`,
                          color: accentColor,
                          borderColor: `${accentColor}30`
                        }}
                      >
                        {secConfig.short}
                      </span>
                      
                      <span className="text-sm text-slate-300 font-medium group-hover:text-white transition-colors truncate">
                        {entry.meetings?.title || "Spotkanie usunięte"}
                      </span>
                    </div>

                    {/* czas */}
                    <div className="col-span-4 md:col-span-3 text-right">
                      <span className="font-mono text-sm text-slate-400 block">
                        {new Date(entry.scanned_at).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-xs text-slate-600 block">
                        {new Date(entry.scanned_at).toLocaleDateString('pl-PL')}
                      </span>
                    </div>

                  </div>
                );
              })}

              {(!recentActivity || recentActivity.length === 0) && (
                <div className="p-8 text-center text-slate-500">
                  Jeszcze nikt się nie wpisał. Czas zagonić studentów na spotkanie!
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// --- helpersy ---

// oblicza statystyki dla danej sekcji
function processSectionStats(meetings: any[], sectionId: string) {
  const sectionMeetings = meetings?.filter((m: any) => m.section === sectionId) || [];
  
  if (sectionMeetings.length === 0) return null;

  // wyciągamy liczby obecności z tablicy [{count: X}] którą zwraca Supabase
  const counts = sectionMeetings.map((m: any) => m.attendance?.[0]?.count || 0);
  
  const total = counts.reduce((a: number, b: number) => a + b, 0);
  const avg = total / sectionMeetings.length;
  const max = Math.max(...counts);

  return {
    meetings: sectionMeetings,
    stats: {
      total,
      avg: avg.toFixed(1),
      max
    }
  };
}

// komponent Kolumny Sekcji
function SectionColumn({ data, config }: { data: any, config: any }) {
  // jeśli brak danych, wyświetlamy pusty, wyszarzony placeholder
  if (!data) return (
  <div className="flex flex-col h-full gap-4 opacity-50">
    <div className={`bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg`}>
      <h3 className={`text-xl font-bold text-${config.color}-400`}>{config.label}</h3>
      <p className="text-slate-500 text-sm mt-1">Brak danych do wyświetlenia</p>
    </div>
    <div className={`grow rounded-2xl bg-slate-900/30 border border-slate-800 border-dashed`}></div>
  </div>
);

return (
    <div className={`flex flex-col gap-4 ${config.bgColor} border ${config.borderColor} rounded-2xl p-0 shadow-lg`}>
      {/* header */}
      <div className={`
        relative overflow-hidden bg-slate-900 p-6 rounded-2xl border-b border-${config.color}-900/50 shadow-lg shadow-${config.color}-900/10
      `}>
        <div className={`absolute -top-2 -right-2 text-8xl font-black opacity-5 text-${config.color}-500 select-none pointer-events-none`}>
          {config.label}
        </div>

        <h3 className={`text-xl font-bold text-white mb-1 flex items-center gap-2 relative z-10`}>
          {config.label}
        </h3>
        <p className={`text-xs font-bold uppercase tracking-wider text-${config.color}-400 mb-6 relative z-10`}>
          Podsumowanie Frekwencji
        </p>
        
        {/* staty */}
        <div className="grid grid-cols-3 gap-4 relative z-10">
          <div className="text-center">
            <div className="text-3xl font-extrabold text-white">{data.stats.total}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">Obecności</div>
          </div>
          <div className="text-center border-l border-white/5">
            <div className="text-3xl font-extrabold text-white">{data.stats.avg}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">Średnia</div>
          </div>
          <div className="text-center border-l border-white/5">
            <div className={`text-3xl font-extrabold text-${config.color}-400`}>{data.stats.max}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">Rekord</div>
          </div>
        </div>
      </div>

      {/* lista pod headerem */}
      <div className={`
        rounded-2xl pt-0 p-4
        max-h-[600px] overflow-y-auto custom-scrollbar flex flex-col gap-3
      `}>
        {data.meetings.map((m: any) => (
          <SectionMeetingCard key={m.id} meeting={m} config={config} />
        ))}
      </div>
    </div>

  );
}

// karty spotkan w sekcji
function SectionMeetingCard({ meeting, config }: { meeting: any, config: any }) {
  const dateObj = new Date(meeting.date);
  const count = meeting.attendance?.[0]?.count || 0;

  return (
    <Link 
      href={`/meet/${meeting.id}`}
      className={`
        group block bg-slate-900 border border-slate-800 p-5 rounded-xl 
        hover:border-${config.color}-500 hover:shadow-lg hover:shadow-${config.color}-500/10 
        hover:-translate-y-1 transition-all duration-300 relative overflow-hidden
      `}
    >
      <div className={`absolute top-0 left-0 w-1 h-full bg-${config.color}-500 opacity-0 group-hover:opacity-100 transition-opacity`}></div>

      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-mono text-slate-500">
          {dateObj.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}
        </span>
        
        <div className={`
          flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold 
          bg-${config.color}-500/10 text-${config.color}-400 border border-${config.color}-500/20
        `}>
          <span>👥</span>
          <span>{count}</span>
        </div>
      </div>

      <h4 className="font-bold text-white text-lg leading-tight group-hover:text-indigo-200 transition-colors line-clamp-2 mb-1">
        {meeting.title}
      </h4>
      
      <p className="text-xs text-slate-500 truncate">
        📍 {meeting.location}
      </p>
    </Link>
  );
}

function StatCard({ icon, label, value, sub, color, border }: any) {
  return (
    <div className={`bg-slate-900 p-6 rounded-2xl border ${border} shadow-lg relative overflow-hidden`}>
      <div className={`absolute top-0 right-0 p-4 opacity-10 text-${color}-500 text-6xl font-bold`}>{icon}</div>
      <h3 className="text-slate-400 text-sm uppercase tracking-wider font-bold">{label}</h3>
      <p className="text-5xl font-extrabold text-white mt-2">{value}</p>
      <p className={`text-${color}-400 text-xs mt-2`}>{sub}</p>
    </div>
  );
}