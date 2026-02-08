import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function SelectMeetingToDeletePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') redirect("/");

  const { data: meetings } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .order('date', { ascending: false });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 md:p-12">
      <div className="max-w-5xl mx-auto">
        
        <Link href="/" className="text-rose-400 hover:text-rose-300 mb-8 block">← Wróć do panelu</Link>
        
        <h1 className="text-3xl font-bold text-white mb-2">Usuń Spotkanie</h1>
        <p className="text-slate-400 mb-8">Wybierz wydarzenie, które chcesz trwale usunąć.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meetings?.map((meeting) => (
            <Link 
              key={meeting.id} 
              href={`/meet/delete/${meeting.id}`} // <--- Link do potwierdzenia
              className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-rose-500/50 hover:bg-rose-950/10 transition group"
            >
              <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-white group-hover:text-rose-400 transition">{meeting.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                        {new Date(meeting.date).toLocaleDateString('pl-PL')}
                    </p>
                </div>
                {/* Ikona kosza */}
                <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition">
                  🗑️ Usuń
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}