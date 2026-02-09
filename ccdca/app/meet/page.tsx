import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSectionStyle } from "@/lib/sections";


export const dynamic = 'force-dynamic';

export default async function MeetingsListPage() {
  const session = await getServerSession(authOptions);

  // 1. Zabezpieczenie (opcjonalne, jeśli chcesz żeby członkowie też widzieli listę, usuń ten blok)
  // Zakładam jednak, że to widok panelu admina
  if (!session || (session.user as any).role !== 'admin') {
    redirect("/");
  }

  // 2. Pobieramy WSZYSTKIE spotkania posortowane od najnowszych
  const { data: meetings, error } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .order('date', { ascending: false });

  if (error) {
    return <div className="p-8 text-red-500">Błąd pobierania danych: {error.message}</div>;
  }

  // 3. Rozdzielamy na Nadchodzące i Historię
  const now = new Date();
  const upcoming = meetings?.filter(m => new Date(m.date) >= now).reverse() || [];
  const past = meetings?.filter(m => new Date(m.date) < now) || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Nagłówek i przycisk powrotu */}
        <div className="flex justify-between items-center mb-12">
          <div>
             <Link href="/" className="text-indigo-400 hover:text-indigo-300 transition text-sm mb-2 block">
                ← Wróć do panelu
             </Link>
             <h1 className="text-4xl font-bold text-white">Lista Spotkań</h1>
          </div>
          <Link 
            href="/meet/create"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-bold transition shadow-lg shadow-indigo-500/20"
          >
            + Nowe Spotkanie
          </Link>
        </div>

        {/* SEKJA 1: Nadchodzące (Priorytet) */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-emerald-400 mb-6 flex items-center gap-2">
            <span className="animate-pulse">●</span> Nadchodzące Wydarzenia
          </h2>
          
          {upcoming.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 text-center text-slate-500">
              Brak zaplanowanych spotkań. Zapędź studentów do działania!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcoming.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} isUpcoming={true} />
              ))}
            </div>
          )}
        </div>

        {/* SEKJA 2: Historia */}
        <div>
          <h2 className="text-2xl font-bold text-slate-400 mb-6">Archiwum</h2>
          
          {past.length === 0 ? (
             <p className="text-slate-600">Pusto tu. Zorganizujcie coś!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-80 hover:opacity-100 transition-opacity">
              {past.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} isUpcoming={false} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// --- KOMPONENT KARTY (Dla czytelności kodu) ---
function MeetingCard({ meeting, isUpcoming }: { meeting: any, isUpcoming: boolean }) {
  const dateObj = new Date(meeting.date);
  const dateStr = dateObj.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
  
  // Pobieramy style dla danej sekcji
  const style = getSectionStyle(meeting.section);

  return (
    <Link 
      href={`/meet/${meeting.id}`}
      className={`
        group block p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden
        ${isUpcoming 
            ? `bg-slate-900 ${style.borderColor} border hover:shadow-${style.color}-500/10` 
            : "bg-slate-900/40 border-slate-800 hover:border-slate-600"}
      `}
    >
      {/* Kolorowy pasek gradientu na górze (ozdobnik) */}
      {isUpcoming && (
        <div className  ={`absolute top-0 left-0 w-full h-1 bg-linear-to-r ${style.gradient}`} />
      )}

      <div className="flex justify-between items-start mb-4">
        {/* Badge z nazwą sekcji */}
        <div className={`
            px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border
            ${isUpcoming 
                ? `${style.bgColor} ${style.textColor} ${style.borderColor}` 
                : "bg-slate-800 text-slate-500 border-transparent"}
        `}>
          {style.short}
        </div>
        <span className="text-slate-500 text-sm font-mono">
           {dateObj.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <h3 className={`text-xl font-bold text-white mb-2 transition-colors ${isUpcoming ? `group-hover:${style.textColor}` : ''}`}>
        {meeting.title}
      </h3>
      
      <p className="text-slate-400 text-sm line-clamp-2 mb-4 h-10">
        {meeting.description || "Brak opisu."}
      </p>

      <div className="flex items-center text-slate-500 text-sm pt-4 border-t border-white/5">
        <span className="mr-2">📅 {dateStr}</span>
        <span className="truncate">📍 {meeting.location}</span>
      </div>
    </Link>
  );
}