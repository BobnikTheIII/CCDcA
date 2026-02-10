import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { notFound, redirect } from "next/navigation";
import { updateMeeting } from "@/app/actions/updateMeeting";
import SectionSelector from "@/components/SectionSelector";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditMeetingPage({ params }: Props) {
  const { id } = await params;
  // sesja, klasyczek
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any).role !== 'admin') {
    redirect("/");
  }

  //dane dane dane
  const { data: meeting } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .eq('id', id)
    .single();

  if (!meeting) return notFound();

  const defaultDate = new Date(meeting.date).toISOString().slice(0, 16);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8">
      <main className="max-w-2xl mx-auto py-12">
        <a href="/meet/edit" className="text-amber-400 hover:text-amber-300 mb-8 block transition">
          ← Anuluj i wróć do listy
        </a>

        <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-8 shadow-2xl">
          <div className="mb-8 border-b border-white/5 pb-4">
            <h1 className="text-3xl font-bold text-white">Edycja Wydarzenia</h1>
            <p className="text-slate-400 mt-1">Zmiany zostaną zapisane natychmiast.</p>
          </div>

          <form action={updateMeeting} className="space-y-6">
            
            <input type="hidden" name="id" value={meeting.id} />

            {/* tytuł */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nazwa Wydarzenia</label>
              <input 
                type="text" name="title" required
                defaultValue={meeting.title}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 outline-none transition"
              />
            </div>

            {/* data, miejsce */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Data</label>
                <input 
                  type="datetime-local" name="date" required
                  defaultValue={defaultDate}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 outline-none transition [scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Lokalizacja</label>
                <input 
                  type="text" name="location" 
                  defaultValue={meeting.location}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 outline-none transition"
                />
              </div>
            </div>
              <input type="hidden" name="id" value={meeting.id} />
              {/* sekcja */}
              <SectionSelector defaultValue={meeting.section} />

            {/* opis */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Opis</label>
              <textarea 
                name="description" rows={4}
                defaultValue={meeting.description}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 outline-none transition resize-none"
              />
            </div>

            {/* P R Z Y C I S K */}
            <div className="pt-4">
              <button 
                type="submit"
                className="w-full bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-500/20 transition transform hover:scale-[1.02] cursor-pointer"
              >
                Zapisz Zmiany
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}