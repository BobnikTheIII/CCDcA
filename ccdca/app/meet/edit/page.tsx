import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function SelectMeetingToEditPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') redirect("/");

  // Pobieramy tylko aktywne lub przyszłe spotkania (opcjonalnie wszystkie)
  const { data: meetings } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .order('date', { ascending: false });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 md:p-12">
      <div className="max-w-5xl mx-auto">
        
        <Link href="/" className="text-indigo-400 hover:text-indigo-300 mb-8 block">← Wróć do panelu</Link>
        
        <h1 className="text-3xl font-bold text-white mb-2">Edytuj Spotkanie</h1>
        <p className="text-slate-400 mb-8">Wybierz wydarzenie, które chcesz zmodyfikować.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meetings?.map((meeting) => (
            <Link 
              key={meeting.id} 
              href={`/meet/edit/${meeting.id}`} // <--- Link do formularza edycji
              className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-amber-500/50 hover:bg-slate-800 transition group"
            >
              <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-white group-hover:text-amber-400 transition">{meeting.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                        {new Date(meeting.date).toLocaleDateString('pl-PL')} • {meeting.location}
                    </p>
                </div>
                <span className="text-amber-500 opacity-0 group-hover:opacity-100 transition">✎ Edytuj</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}