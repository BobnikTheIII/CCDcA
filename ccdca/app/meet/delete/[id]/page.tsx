import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { notFound, redirect } from "next/navigation";
import { deleteMeeting } from "@/app/actions/deleteMeeting"; // <--- Import akcji
import Link from "next/link";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ConfirmDeletePage({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any).role !== 'admin') redirect("/");

  const { data: meeting } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .eq('id', id)
    .single();

  if (!meeting) return notFound();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      
      <div className="w-full max-w-lg bg-slate-900 border border-rose-500/30 rounded-2xl p-8 shadow-2xl shadow-rose-900/20 text-center">
        
        {/* Ikona Ostrzeżenia */}
        <div className="mx-auto w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Czy na pewno chcesz usunąć?</h1>
        <p className="text-slate-400 mb-6">
          Zamierzasz trwale usunąć spotkanie: <br/>
          <span className="text-white font-bold text-lg">{meeting.title}</span>
        </p>

        <div className="bg-rose-950/30 border border-rose-900/50 rounded-lg p-4 mb-8 text-sm text-rose-300 text-left">
          <strong>⚠️ Ostrzeżenie:</strong> Ta operacja jest nieodwracalna. 
          Usunięcie spotkania spowoduje również usunięcie całej 
          listy obecności powiązanej z tym wydarzeniem.
        </div>

        <div className="flex flex-col gap-3">
          {/* FORMULARZ USUWANIA */}
          <form action={deleteMeeting}>
            <input type="hidden" name="id" value={meeting.id} />
            <button 
              type="submit"
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-rose-500/20 cursor-pointer"
            >
              Tak, usuń trwale 🗑️
            </button>
          </form>

          {/* Przycisk Anuluj */}
          <Link 
            href="/meet/delete"
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl transition"
          >
            Anuluj
          </Link>
        </div>

      </div>
    </div>
  );
}