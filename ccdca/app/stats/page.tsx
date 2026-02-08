import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function StatsPage() {
  const session = await getServerSession(authOptions);
  
  // 1. Security Check
  if (!session || (session.user as any).role !== 'admin') {
    redirect("/");
  }

  // 2. Pobieramy dane RÓWNOLEGLE (szybciej niż po kolei)
  const [
    { count: usersCount },
    { count: meetingsCount },
    { count: attendanceCount },
    { data: recentActivity }
  ] = await Promise.all([
    // Liczba użytkowników
    supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
    
    // Liczba spotkań
    supabaseAdmin.from('meetings').select('*', { count: 'exact', head: true }),
    
    // Suma obecności
    supabaseAdmin.from('attendance').select('*', { count: 'exact', head: true }),
    
    // Ostatnie 10 wpisów (JOIN z tabelami users i meetings)
    supabaseAdmin
      .from('attendance')
      .select('scanned_at, users(username, avatar_url), meetings(title)')
      .order('scanned_at', { ascending: false })
      .limit(10)
  ]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        <Link href="/" className="text-indigo-400 hover:text-indigo-300 mb-8 block transition">
          ← Wróć do panelu
        </Link>
        
        <h1 className="text-4xl font-bold text-white mb-8">Statystyki Koła 📊</h1>

        {/* 1. KAFELKI KPI (Key Performance Indicators) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          
          {/* Karta: Członkowie */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-blue-500/20 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-500 text-6xl font-bold">👤</div>
            <h3 className="text-slate-400 text-sm uppercase tracking-wider font-bold">Członkowie</h3>
            <p className="text-5xl font-extrabold text-white mt-2">{usersCount || 0}</p>
            <p className="text-blue-400 text-xs mt-2">Zarejestrowani w bazie</p>
          </div>

          {/* Karta: Spotkania */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-purple-500/20 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10 text-purple-500 text-6xl font-bold">📅</div>
            <h3 className="text-slate-400 text-sm uppercase tracking-wider font-bold">Spotkania</h3>
            <p className="text-5xl font-extrabold text-white mt-2">{meetingsCount || 0}</p>
            <p className="text-purple-400 text-xs mt-2">Od początku działania</p>
          </div>

          {/* Karta: Obecności */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-emerald-500/20 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10 text-emerald-500 text-6xl font-bold">✅</div>
            <h3 className="text-slate-400 text-sm uppercase tracking-wider font-bold">Frekwencja</h3>
            <p className="text-5xl font-extrabold text-white mt-2">{attendanceCount || 0}</p>
            <p className="text-emerald-400 text-xs mt-2">Potwierdzonych obecności</p>
          </div>
        </div>

        {/* 2. TABELA: OSTATNIA AKTYWNOŚĆ */}
        <h2 className="text-2xl font-bold text-white mb-6">Ostatnia Aktywność 🕒</h2>
        
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-950 text-slate-200 uppercase font-bold text-xs">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Wydarzenie</th>
                <th className="px-6 py-4">Czas Zeskanowania</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentActivity?.map((entry: any, index) => (
                <tr key={index} className="hover:bg-slate-800/50 transition">
                  {/* Kolumna 1: User */}
                  <td className="px-6 py-4 flex items-center gap-3">
                    {entry.users?.avatar_url ? (
                        <img 
                          src={entry.users.avatar_url} 
                          alt="Avatar" 
                          className="w-8 h-8 rounded-full border border-slate-700"
                        />
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">?</div>
                    )}
                    <span className="font-medium text-white">{entry.users?.username || "Nieznany"}</span>
                  </td>
                  
                  {/* Kolumna 2: Spotkanie */}
                  <td className="px-6 py-4">
                    <span className="bg-indigo-500/10 text-indigo-300 px-2 py-1 rounded text-xs font-bold border border-indigo-500/20">
                        {entry.meetings?.title || "Usunięte spotkanie"}
                    </span>
                  </td>

                  {/* Kolumna 3: Czas */}
                  <td className="px-6 py-4 font-mono text-emerald-400">
                    {new Date(entry.scanned_at).toLocaleString('pl-PL')}
                  </td>
                </tr>
              ))}
              
              {(!recentActivity || recentActivity.length === 0) && (
                <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-slate-600">
                        Brak danych. Zapędź studentów na spotkanie!
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}