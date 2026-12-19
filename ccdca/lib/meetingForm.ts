import { toSectionKey, type SectionKey } from "./sections.ts";

export interface MeetingInput {
  title: string;
  description: string;
  section: SectionKey;
  date: string; // ISO
  location: string;
}

/** Odczytuje i sprawdza dane z formularza spotkania. */
export function parseMeetingForm(formData: FormData): MeetingInput {
  const text = (name: string) => String(formData.get(name) ?? "").trim();

  const title = text("title");
  if (!title) throw new Error("Podaj nazwę spotkania.");

  const date = new Date(text("date"));
  if (Number.isNaN(date.getTime())) throw new Error("Podaj poprawną datę spotkania.");

  return {
    title,
    description: text("description"),
    section: toSectionKey(text("section")),
    date: date.toISOString(),
    location: text("location"),
  };
}

/** Data w formacie pola datetime-local, w tej samej strefie, w której czyta ją parseMeetingForm. */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}
