"use client";

import { useState } from "react";
import { SECTIONS } from "@/lib/sections";

interface SectionSelectorProps {
  defaultValue?: string;
}

export default function SectionSelector({ defaultValue = 'other' }: SectionSelectorProps) {
  const [selected, setSelected] = useState<string>(defaultValue);

  // togel (do krecenia wyboru sekcji)
  const handleToggle = (id: string) => {
    if (selected === id) {
      setSelected('other');
    } else {
      setSelected(id);
    }
  };

  const toggles = [SECTIONS.aegis, SECTIONS.node, SECTIONS.connect];

  return (
    <div className="mb-8">
      <label className="block text-sm font-medium text-slate-300 mb-4">
        Sekcja Koła <span className="text-slate-500 text-xs ml-2">(Zostaw puste dla spotkania ogólnego)</span>
      </label>

      <div className="flex gap-4">
        {toggles.map((sec) => {
          const isActive = selected === sec.id;

          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleToggle(sec.id as string)}
              className={`
                flex-1 p-4 rounded-xl border-2 transition-all duration-200 group relative overflow-hidden
                ${isActive 
                  ? `bg-${sec.color}-500/10 border-${sec.color}-500 shadow-[0_0_20px_rgba(0,0,0,0.3)] shadow-${sec.color}-500/20` 
                  : "bg-slate-900 border-slate-800 hover:border-slate-600 opacity-60 hover:opacity-100"}
              `}
            >
              {/* kluczowa czesc frontu */}
              <div className={`text-3xl font-black mb-1 transition-colors ${isActive ? `text-${sec.color}-400` : "text-white"}`}>
                {sec.label}
              </div>
              
              <div className={`text-xs font-medium uppercase tracking-wider ${isActive ? `text-${sec.color}-300` : "text-slate-500"}`}>
                {sec.label.split(' - ')[1] || sec.label}
              </div>

              {isActive && (
                <div className={`absolute top-3 right-3 w-2 h-2 rounded-full bg-${sec.color}-500 shadow-[0_0_10px_currentColor]`} />
              )}
            </button>
          );
        })}
      </div>

      {selected === 'other' && (
        <div className="mt-4 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-center animate-in fade-in">
          <p className="text-sm text-slate-400">
            Wybrano: <span className="text-white font-bold">Wspólne Spotkanie (Wszystkie Sekcje)</span>
          </p>
        </div>
      )}

      {/* nie dotykać */}
      <input type="hidden" name="section" value={selected} />
    </div>
  );
}