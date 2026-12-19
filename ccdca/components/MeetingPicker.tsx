import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { listMeetings } from "@/lib/meetings";

const ACCENTS = {
  edit: {
    back: "text-indigo-400 hover:text-indigo-300",
    card: "hover:border-amber-500/50 hover:bg-slate-800",
    title: "group-hover:text-amber-400",
    hint: "text-amber-500",
  },
  delete: {
    back: "text-rose-400 hover:text-rose-300",
    card: "hover:border-rose-500/50 hover:bg-rose-950/10",
    title: "group-hover:text-rose-400",
    hint: "text-rose-500",
  },
};

interface MeetingPickerProps {
  mode: keyof typeof ACCENTS;
  title: string;
  description: string;
  hint: string;
}

/** Lista spotkań prowadząca do /meet/edit/[id] albo /meet/delete/[id]. */
export default async function MeetingPicker({ mode, title, description, hint }: MeetingPickerProps) {
  await requireAdminPage();
  const meetings = await listMeetings();
  const styles = ACCENTS[mode];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 md:p-12">
      <div className="max-w-5xl mx-auto">
        <Link href="/" className={`${styles.back} mb-8 block`}>← Wróć do panelu</Link>

        <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
        <p className="text-slate-400 mb-8">{description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meetings.map((meeting) => (
            <Link
              key={meeting.id}
              href={`/meet/${mode}/${meeting.id}`}
              className={`bg-slate-900 border border-slate-800 p-6 rounded-xl ${styles.card} transition group`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className={`font-bold text-white ${styles.title} transition`}>{meeting.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {new Date(meeting.date).toLocaleDateString("pl-PL")} • {meeting.location}
                  </p>
                </div>
                <span className={`${styles.hint} opacity-0 group-hover:opacity-100 transition`}>{hint}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
