import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ExportPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== 'admin') {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        
        <Link href="/" className="text-indigo-400 hover:text-indigo-300 mb-8 block transition">
          ← Wróć do panelu głównego
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500"></div>

          <div className="mb-8">
            <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner">
              💾
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Eksport Danych</h1>
            <p className="text-slate-400">
              Pobierz pełną historię obecności w formacie CSV.
            </p>
          </div>

          <div className="bg-slate-950/50 rounded-xl p-6 text-left mb-8 border border-white/5 text-sm space-y-2">
            <p className="font-bold text-slate-300 mb-2">Zawartość pliku:</p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>Daty i nazwy wszystkich spotkań</li>
              <li>Nazwy użytkowników Discord</li>
              <li><span className="text-emerald-400 font-mono">Discord ID</span> (unikalny identyfikator)</li>
              <li>Dokładny czas zeskanowania kodu</li>
            </ul>
            <p className="text-xs text-slate-500 mt-4 italic">
              * Plik jest gotowy do importu do Excela lub przetworzenia przez zewnętrzne skrypty mapujące.
            </p>
          </div>

          <a 
            href="/api/export/csv" 
            className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-indigo-600 font-lg rounded-xl hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 focus:outline-none ring-offset-2 focus:ring-2 ring-indigo-500"
          >
            <span>Pobierz Plik .CSV</span>
            <svg className="w-5 h-5 ml-2 -mr-1 transition-transform group-hover:translate-y-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
            </svg>
          </a>

        </div>
      </div>
    </div>
  );
}