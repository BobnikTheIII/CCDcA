import Link from "next/link";
import { createMeeting } from "@/app/actions/meetings";
import MeetingForm from "@/components/MeetingForm";
import { requireAdminPage } from "@/lib/auth";

export default async function NewMeetingPage() {
  await requireAdminPage();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <main className="max-w-2xl mx-auto px-6 py-24">
        <Link href="/meet" className="inline-flex items-center text-indigo-400 hover:text-indigo-300 mb-8 transition">
          ← Wróć do panelu
        </Link>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="mb-8 border-b border-white/5 pb-4">
            <h1 className="text-3xl font-bold text-white">Nowe Spotkanie</h1>
            <p className="text-slate-400 mt-1">Wypełnij dane, aby wygenerować kod obecności.</p>
          </div>
          <MeetingForm action={createMeeting} accent="indigo" submitLabel="Utwórz Spotkanie" />
        </div>
      </main>
    </div>
  );
}
