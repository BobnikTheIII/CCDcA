import Link from "next/link";
import { notFound } from "next/navigation";
import { updateMeeting } from "@/app/actions/meetings";
import MeetingForm from "@/components/MeetingForm";
import { requireAdminPage } from "@/lib/auth";
import { getMeeting } from "@/lib/meetings";

export default async function EditMeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdminPage();

  const meeting = await getMeeting("id", id);
  if (!meeting) notFound();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8">
      <main className="max-w-2xl mx-auto py-12">
        <Link href="/meet/edit" className="text-amber-400 hover:text-amber-300 mb-8 block transition">
          ← Anuluj i wróć do listy
        </Link>

        <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-8 shadow-2xl">
          <div className="mb-8 border-b border-white/5 pb-4">
            <h1 className="text-3xl font-bold text-white">Edycja Wydarzenia</h1>
            <p className="text-slate-400 mt-1">Zmiany zostaną zapisane natychmiast.</p>
          </div>
          <MeetingForm action={updateMeeting} accent="amber" submitLabel="Zapisz Zmiany" meeting={meeting} />
        </div>
      </main>
    </div>
  );
}
