"use client";

import { useState } from "react";
import { getUserStats } from "@/app/actions/getUserStats";
import { SECTIONS } from "@/lib/sections";
import Link from "next/link";

export default function UserStatsLookup({ users }: { users: any[] }) {
  const [selectedId, setSelectedId] = useState("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSelect = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const userId = e.target.value;
    setSelectedId(userId);
    if (!userId) {
      setData(null);
      return;
    }

    setLoading(true);
    const result = await getUserStats(userId);
    setData(result);
    setLoading(false);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
      
      <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-slate-800 to-slate-900 border-b border-white/5 z-0" />

      <div className="relative z-10 p-6 md:p-8">
        
        {/* header */}
        <div className="mb-4">
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            🕵️ Panel Studenta
          </h2>
          <p className="text-slate-400">Analiza indywidualnej aktywności członka koła.</p>
        </div>

        {/* loading */}
        {loading && (
           <div className="py-20 text-center animate-pulse">
              <div className="w-32 h-32 bg-slate-800 rounded-full mx-auto mb-6"></div>
              <div className="h-6 bg-slate-800 rounded w-1/3 mx-auto"></div>
           </div>
        )}

        {/* struktura */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 animate-in fade-in slide-in-from-bottom-4">
            
            {/* lewy col */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* menu */}
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-700 shadow-lg">
                <select 
                  className="w-full bg-slate-900 border border-slate-800 text-white p-4 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium cursor-pointer hover:bg-slate-800 transition"
                  value={selectedId}
                  onChange={handleSelect}
                >
                  <option value="">-- Wybierz użytkownika z listy --</option>
                  {users.map(u => (
                    <option key={u.discord_id} value={u.discord_id}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </div>

              {/* info uzytkownika */}
              {data && !loading && (
                <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl">
                   
                   <div className="relative inline-block mb-6">
                      {data.user.avatar_url ? (
                        <img 
                          src={data.user.avatar_url} 
                          alt={data.user.username} 
                          className="w-40 h-40 rounded-full border-4 border-slate-800 shadow-2xl object-cover"
                        />
                      ) : (
                        <div className="w-40 h-40 rounded-full bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-6xl font-bold text-white border-4 border-slate-800 shadow-2xl">
                          {data.user.username.charAt(0).toUpperCase()}
                        </div>
                      )}
                      
                      {/* frekwencja */}
                      <div className="absolute bottom-2 right-2 bg-slate-900 text-white font-bold px-4 py-2 rounded-full border-2 border-slate-700 shadow-lg flex items-center gap-2">
                         <span>✅</span>
                         <span className="text-lg">{data.totalAttendance}</span>
                      </div>
                   </div>
                   
                   <h3 className="text-3xl font-bold text-white mb-2">{data.user.username}</h3>
                   <div className="inline-block px-3 py-1 bg-slate-800 rounded-full text-xs text-slate-400 font-mono mb-8 border border-slate-700">
                      ID: {data.user.discord_id.slice(0, 8)}...
                   </div>
                   
                    <div className="space-y-4 text-left">
                      <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Frekwencja w Sekcjach</h4>
                      
                      <SectionStatRow 
                        sectionKey="aegis" 
                        studentCount={data.studentStats.aegis} 
                        totalMeetings={data.globalStats.aegis} 
                      />
                      <SectionStatRow 
                        sectionKey="node" 
                        studentCount={data.studentStats.node} 
                        totalMeetings={data.globalStats.node} 
                      />
                      <SectionStatRow 
                        sectionKey="connect" 
                        studentCount={data.studentStats.connect} 
                        totalMeetings={data.globalStats.connect} 
                      />
                    </div>
                </div>
              )}
            </div>

            {/* prawy col */}
            <div className="lg:col-span-7 flex flex-col min-w-0 pt-2 mt-8"> 
               {data && !loading ? (
                 <>
                   <div className="flex justify-between items-end mb-6">
                     <h3 className="text-xl font-bold text-white">
                       📅 Ostatnie Spotkania
                     </h3>
                     {/* <span className="text-xs text-slate-500 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
                        Przesuń listę →
                     </span> */}
                   </div>

                   <div className="flex gap-5 overflow-x-auto pb-8 pt-2 px-2 custom-scrollbar snap-x">
                      {data.history.length === 0 ? (
                        <div className="w-full py-16 text-center">
                           <div className="text-4xl mb-4">📭</div>
                           <p className="text-slate-500">Brak obecności na koncie.</p>
                        </div>
                      ) : (
                        data.history.map((entry: any, index: number) => (
                          <HistoryCard key={index} entry={entry} />
                        ))
                      )}
                   </div>
                 </>
               ) : (
                 !loading && (
                   <div className="h-full flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-3xl p-12 bg-slate-900/30 mt-20">
                      <span className="text-4xl mb-4 opacity-50">👈</span>
                      <p className="text-lg">Wybierz studenta,</p>
                      <p className="text-sm">aby zobaczyć statystyki.</p>
                   </div>
                 )
               )}
            </div>

        </div>
      </div>
    </div>
  );
}

// --- helpersy ---

function SectionStatRow({ sectionKey, studentCount, totalMeetings }: { sectionKey: string, studentCount: number, totalMeetings: number }) {
  // @ts-ignore
  const config = SECTIONS[sectionKey] || { 
    short: '?', label: 'Inne', color: 'slate', hex: '#64748b'
  };

  const percentage = totalMeetings > 0 ? (studentCount / totalMeetings) * 100 : 0;

  return (
    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 relative overflow-hidden group">
      
      <div className="flex items-center gap-4 relative z-10">
        
        <div className={`
           w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-xl font-black text-xl border
           bg-slate-950
        `}
        style={{ borderColor: `${config.hex}40`, color: config.hex }}>
           {config.short}
        </div>

        <div className="flex-grow">
           <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-slate-300 text-sm">
                {config.label.includes('-') ? config.label.split(' - ')[1] : config.label}
              </span>
              
              <div className="text-right">
                <span className="font-bold text-xl" style={{ color: config.hex }}>
                  {studentCount} <span className="text-sm text-slate-500">/ {totalMeetings}</span>
                </span>
                {totalMeetings > 0 && (
                   <span className="text-xs text-slate-600 ml-2 font-mono">
                     ({Math.round(percentage)}%)
                   </span>
                )}
              </div>
           </div>

           <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${percentage}%`, backgroundColor: config.hex }}
              />
           </div>
        </div>
      </div>
    </div>
  );
}

function HistoryCard({ entry }: { entry: any }) {
  const meeting = entry.meeting;
  // @ts-ignore
  const config = SECTIONS[meeting.section || 'other'] || SECTIONS.other;
  const accentColor = config?.hex || '#64748b'; 

  return (
    <div className="flex-shrink-0 w-80 bg-slate-900 border border-slate-800 rounded-2xl p-6 snap-start relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 shadow-lg">
       <div 
         className="absolute top-0 left-0 w-full h-1.5" 
         style={{ backgroundColor: accentColor }}
       />
       
       <div className="mb-4 flex justify-between items-start mt-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-slate-950 border"
            style={{ color: accentColor, borderColor: `${accentColor}40` }}
          >
             {config.short || 'N/A'}
          </span>
          <span className="text-xs text-slate-500 font-mono">
             {new Date(meeting.date).toLocaleDateString('pl-PL')}
          </span>
       </div>

       <h4 className="font-bold text-white text-xl leading-tight mb-2 line-clamp-2 h-14" title={meeting.title}>
          {meeting.title}
       </h4>
       
       <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
          <span>📍</span>
          <span className="truncate">{meeting.location}</span>
       </div>

       <Link 
         href={`/meet/${meeting.id}`}
         className="block w-full text-center py-3 rounded-xl text-sm font-bold bg-slate-800 hover:text-white transition-colors border border-slate-700 hover:border-slate-500"
       >
         Szczegóły Spotkania
       </Link>
    </div>
  );
}