import { createMeeting } from "@/app/actions/createMeeting";
import { SECTIONS } from "@/lib/sections";
import SectionSelector from "@/components/SectionSelector";

export default function NewMeetingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      
      <main className="max-w-2xl mx-auto px-6 py-24">
        {/* Nagłówek powrotu */}
        <a href="/meet" className="inline-flex items-center text-indigo-400 hover:text-indigo-300 mb-8 transition">
          ← Wróć do panelu
        </a>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="mb-8 border-b border-white/5 pb-4">
            <h1 className="text-3xl font-bold text-white">Nowe Spotkanie</h1>
            <p className="text-slate-400 mt-1">Wypełnij dane, aby wygenerować kod obecności.</p>
          </div>

          {/* FORMULARZ podpięty pod Server Action */}
          <form action={createMeeting} className="space-y-6">
            
            {/* Tytuł */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
                Nazwa Wydarzenia
              </label>
              <input 
                type="text" 
                name="title" 
                required
                placeholder="np. Warsztaty Arduino #3"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
              />
            </div>

            {/* Data i Miejsce (obok siebie) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-slate-300 mb-2">
                  Data i Godzina
                </label>
                <input 
                  type="datetime-local" 
                  name="date" 
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition [scheme:dark]"
                />
              </div>
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-slate-300 mb-2">
                  Lokalizacja
                </label>
                <input 
                  type="text" 
                  name="location" 
                  placeholder="np. Sala 204 / Discord"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                />
              </div>
            </div>

            <SectionSelector />

            {/* Opis */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
                Opis (Opcjonalnie)
              </label>
              <textarea 
                name="description" 
                rows={4}
                placeholder="O czym będzie spotkanie?"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition resize-none"
              />
            </div>

            {/* Przycisk Submit */}
            <div className="pt-4">
              <button 
                type="submit"
                className="w-full bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                Utwórz Spotkanie
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}