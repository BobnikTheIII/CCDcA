import SectionSelector from "@/components/SectionSelector";
import { toDateTimeLocal } from "@/lib/meetingForm";
import type { Meeting } from "@/lib/types";

const ACCENTS = {
  indigo: {
    input: "focus:ring-2 focus:ring-indigo-500 focus:border-transparent",
    button: "from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-500/20",
  },
  amber: {
    input: "focus:border-amber-500",
    button: "from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-500/20",
  },
};

interface MeetingFormProps {
  action: (formData: FormData) => Promise<void>;
  accent: keyof typeof ACCENTS;
  submitLabel: string;
  meeting?: Meeting; // podane przy edycji
}

/** Formularz spotkania, wspólny dla tworzenia i edycji. */
export default function MeetingForm({ action, accent, submitLabel, meeting }: MeetingFormProps) {
  const styles = ACCENTS[accent];
  const label = "block text-sm font-medium text-slate-300 mb-2";
  const input = `w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none transition ${styles.input}`;

  return (
    <form action={action} className="space-y-6">
      {meeting && <input type="hidden" name="id" value={meeting.id} />}

      <div>
        <label htmlFor="title" className={label}>Nazwa Wydarzenia</label>
        <input
          type="text" id="title" name="title" required
          defaultValue={meeting?.title}
          placeholder="Jak utworzyć tytuł spotkania naukowego?"
          className={input}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="date" className={label}>Data i Godzina</label>
          <input
            type="datetime-local" id="date" name="date" required
            defaultValue={meeting && toDateTimeLocal(meeting.date)}
            className={`${input} [scheme:dark]`}
          />
        </div>
        <div>
          <label htmlFor="location" className={label}>Lokalizacja</label>
          <input
            type="text" id="location" name="location"
            defaultValue={meeting?.location ?? undefined}
            placeholder="RA 114 / Discord"
            className={input}
          />
        </div>
      </div>

      <SectionSelector defaultValue={meeting?.section} />

      <div>
        <label htmlFor="description" className={label}>Opis (Opcjonalnie)</label>
        <textarea
          id="description" name="description" rows={4}
          defaultValue={meeting?.description ?? undefined}
          placeholder="O czym będzie spotkanie?"
          className={`${input} resize-none`}
        />
      </div>

      {/* P R Z Y C I S K */}
      <div className="pt-4">
        <button
          type="submit"
          className={`w-full bg-linear-to-r ${styles.button} text-white font-bold py-4 rounded-xl shadow-lg transition transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer`}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
