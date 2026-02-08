import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import Link from "next/link";
import { verifyAttendance } from "@/app/actions/verifyAttendance";
import { redirect } from "next/navigation";

type Props = {
  params: Promise<{ code: string }>; // Pamiętaj o Promise w Next.js 15
};

export default async function VerifyPage({ params }: Props) {
  const { code } = await params;
  const session = await getServerSession(authOptions);

  // --- 1. SPRAWDZAMY CZY SPOTKANIE ISTNIEJE ---
  const { data: meeting } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .eq('secret_code', code) // Szukamy po tajnym kodzie z URL
    .single();

  if (!meeting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-4 text-center">
        <h1 className="text-4xl mb-4">🚫</h1>
        <h2 className="text-2xl font-bold text-white mb-2">Nieprawidłowy Kod</h2>
        <p className="text-slate-400">To spotkanie nie istnieje lub kod wygasł.</p>
        <Link href="/" className="mt-8 text-indigo-400">Wróć na stronę główną</Link>
      </div>
    );
  }

  // --- 2. JEŚLI NIEZALOGOWANY -> PRZYCISK LOGOWANIA ---
  if (!session || !session.user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
          <h1 className="text-2xl font-bold text-white mb-2">{meeting.title}</h1>
          <p className="text-slate-400 mb-8">Zaloguj się, aby potwierdzić obecność.</p>
          
          {/* Przycisk logowania z przekierowaniem powrotnym (callbackUrl) */}
          <Link 
            href={`/api/auth/signin?callbackUrl=/verify/${code}`}
            className="block w-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-3 rounded-xl transition shadow-lg shadow-[#5865F2]/20"
          >
            Zaloguj przez Discord
          </Link>
        </div>
      </div>
    );
  }

  // --- 3. SPRAWDZAMY CZY JUŻ OBECNY ---
  const userId = (session.user as any).id;
  const { data: attendance } = await supabaseAdmin
    .from('attendance')
    .select('id')
    .eq('user_id', userId)
    .eq('meeting_id', meeting.id)
    .single();

  const isAlreadyPresent = !!attendance;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      
      {/* Tło ozdobne */}
      <div className="absolute top-0 left-0 w-full h-full bg-indigo-500/5 blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        
        {/* KARTA SPOTKANIA */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-3xl p-8 text-center shadow-2xl">
          
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/10 text-3xl mb-6">
            📍
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">{meeting.title}</h1>
          <p className="text-slate-400 text-sm mb-6">
            {new Date(meeting.date).toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' })}
            <br/>
            {meeting.location}
          </p>

          <div className="h-px bg-white/10 w-full mb-8"></div>

          {/* LOGIKA STANU */}
          {isAlreadyPresent ? (
            
            // STAN A: JUŻ OBECNY
            <div className="animate-in fade-in zoom-in duration-500">
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl mb-6">
                <p className="font-bold text-lg">Jesteś na liście! ✅</p>
                <p className="text-sm opacity-80">Możesz zamknąć to okno.</p>
              </div>
              <Link href="/" className="text-slate-400 hover:text-white text-sm transition">
                Przejdź do panelu użytkownika
              </Link>
            </div>

          ) : (

            // STAN B: POTWIERDŹ OBECNOŚĆ
            <form action={async () => {
                'use server';
                // Wywołujemy Server Action bezpośrednio z formularza
                await verifyAttendance(meeting.id);
            }}>
              <button 
                type="submit"
                className="w-full bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20 transition transform active:scale-95 group cursor-pointer"
              >
                <span>Potwierdź Obecność 👋</span>
              </button>
              <p className="text-xs text-slate-500 mt-4">
                Jako: <span className="text-slate-300">{session.user.name}</span>
              </p>
            </form>

          )}

        </div>
      </div>
    </div>
  );
}