"use client";

import { useState } from "react";
import { CLUB_SECTIONS, SECTIONS, toSectionKey, type SectionKey } from "@/lib/sections";

export default function SectionSelector({ defaultValue }: { defaultValue?: string | null }) {
  const [selected, setSelected] = useState<SectionKey>(toSectionKey(defaultValue));

  return (
    <div className="mb-8">
      <p className="block text-sm font-medium text-slate-300 mb-4">
        Sekcja Koła <span className="text-slate-500 text-xs ml-2">(Zostaw puste dla spotkania ogólnego)</span>
      </p>

      <div className="flex gap-4">
        {CLUB_SECTIONS.map((key) => {
          const style = SECTIONS[key];
          const isActive = selected === key;

          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              // drugie kliknięcie odznacza sekcję
              onClick={() => setSelected(isActive ? "other" : key)}
              className={`
                flex-1 p-4 rounded-xl border-2 transition-all duration-200 group relative overflow-hidden
                ${isActive
                  ? `${style.bgColor} ${style.borderColor} shadow-[0_0_20px_rgba(0,0,0,0.3)] ${style.selectedShadow}`
                  : "bg-slate-900 border-slate-800 hover:border-slate-600 opacity-60 hover:opacity-100"}
              `}
            >
              <div className={`text-3xl font-black mb-1 transition-colors ${isActive ? style.textColor : "text-white"}`}>
                {style.label}
              </div>
              <div className={`text-xs font-medium uppercase tracking-wider ${isActive ? style.textSoft : "text-slate-500"}`}>
                {style.label}
              </div>
              {isActive && (
                <div className={`absolute top-3 right-3 w-2 h-2 rounded-full ${style.bgSolid} shadow-[0_0_10px_currentColor]`} />
              )}
            </button>
          );
        })}
      </div>

      {selected === "other" && (
        <div className="mt-4 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-center animate-in fade-in">
          <p className="text-sm text-slate-400">
            Wybrano: <span className="text-white font-bold">Wspólne Spotkanie (Wszystkie Sekcje)</span>
          </p>
        </div>
      )}

      {/* nie dotykać: tędy wybór trafia do formularza */}
      <input type="hidden" name="section" value={selected} />
    </div>
  );
}
