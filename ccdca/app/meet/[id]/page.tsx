import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { notFound } from "next/navigation";
import QRCode from "react-qr-code";
import Link from "next/link";

// Definicja typów dla Next.js 15 (params to Promise!)
type Props = {
  params: Promise<{ id: string }>;
};

export default async function MeetingDetailsPage({ params }: Props) {
  // 1. ROZPAKOWUJEMY PARAMS (To naprawia Twój błąd)
  const { id } = await params;

  const session = await getServerSession(authOptions);

  // 2. Sprawdzamy uprawnienia (czy to Admin)
  // Używamy bezpiecznego rzutowania
  const userRole = (session?.user as any)?.role;

  if (userRole !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-red-500">
        <div className="bg-red-900/20 p-8 rounded-xl border border-red-500/50">
          <h1 className="text-2xl font-bold">⛔ Brak Dostępu</h1>
          <p>Tylko Magnificencja może zarządzać spotkaniami.</p>
        </div>
      </div>
    );
  }

  // 3. Pobieramy szczegóły spotkania z bazy
  // Zauważ, że używamy zmiennej 'id', a nie 'params.id'
  const { data: meeting, error } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .eq('id', id) // <--- Tu używamy rozpakowanego ID
    .single();

  if (error || !meeting) {
    console.error("Błąd pobierania spotkania:", error);
    return notFound();
  }

  // 4. Generujemy link do QR kodu
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const verifyLink = `${baseUrl}/verify/${meeting.secret_code}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12 mt-20">
      <div className="max-w-5xl mx-auto">
        
        {/* Przycisk powrotu */}
        <Link href="/" className="inline-flex items-center text-indigo-400 hover:text-indigo-300 mb-8 transition group">
          <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span> 
          Wróć do panelu
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* LEWA KOLUMNA: Informacje */}
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold tracking-wider mb-4 border border-indigo-500/20">
              PANEL ADMINISTRATORA
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
              {meeting.title}
            </h1>
            
            {meeting.description && (
              <p className="text-slate-400 text-lg mb-8 leading-relaxed border-l-4 border-indigo-500/30 pl-4">
                {meeting.description}
              </p>
            )}
            
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-6 backdrop-blur-sm">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">📅</div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Data i Godzina</p>
                  <p className="text-white font-medium">
                    {new Date(meeting.date).toLocaleString('pl-PL', { 
                      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">📍</div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Lokalizacja</p>
                  <p className="text-white font-medium">{meeting.location}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                 <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Tajny kod weryfikacyjny</p>
                 <code className="bg-black/30 px-3 py-1 rounded text-emerald-400 font-mono text-sm select-all cursor-pointer hover:bg-black/50 transition">
                    {meeting.secret_code}
                 </code>
              </div>
            </div>
          </div>

          {/* PRAWA KOLUMNA: Wielki Kod QR */}
          <div className="flex flex-col items-center">
            <div className="bg-white p-8 rounded-3xl shadow-2xl shadow-indigo-500/20 w-full max-w-md aspect-square flex items-center justify-center relative overflow-hidden group">
              
              {/* Ozdobne koła w tle QR */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/5 rounded-br-full"></div>
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-tl-full"></div>

              <div style={{ height: "auto", margin: "0 auto", maxWidth: "100%", width: "100%" }}>
                <QRCode
                  size={256}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  value={verifyLink}
                  viewBox={`0 0 256 256`}
                  level="H" // Wyższy poziom korekcji błędów (lepszy dla skanowania z daleka)
                />
              </div>
            </div>

            <p className="mt-8 text-center text-slate-400 max-w-sm">
              Poproś członków koła o zeskanowanie tego kodu aplikacją aparatu, aby potwierdzić obecność.
            </p>
            
            {/* Link do ręcznego kopiowania (dla admina) */}
            <div className="mt-4 text-xs text-slate-600 font-mono break-all text-center">
              {verifyLink}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}