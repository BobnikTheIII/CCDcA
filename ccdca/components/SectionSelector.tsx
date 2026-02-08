"use client";

import { useState } from "react";
import { SECTIONS } from "@/lib/sections";

interface SectionSelectorProps {
  defaultValue?: string; // Opcjonalne, przydatne przy edycji
}

export default function SectionSelector({ defaultValue = 'other' }: SectionSelectorProps) {
  // Stan przechowuje ID wybranej sekcji (domyślnie 'other')
  const [selected, setSelected] = useState<string>(defaultValue);

  // Funkcja przełączania
  const handleToggle = (id: string) => {
    if (selected === id) {
      setSelected('other'); // Jeśli kliknięto to samo -> odznacz (ustaw 'other')
    } else {
      setSelected(id); // Jeśli inne -> zaznacz nowe
    }
  };

  // Definicja przycisków (Ag, No, Co)
  // Pomijamy 'other', bo on jest stanem domyślnym (brak wciśniętych)
  const toggles = [SECTIONS.ag, SECTIONS.no, SECTIONS.co];

  return (
    <div className="mb-8">
      <label className="block text-sm font-medium text-slate-300 mb-4">
        Sekcja Koła <span className="text-slate-500 text-xs ml-2">(Zostaw puste dla spotkania ogólnego)</span>
      </label>

      <div className="flex gap-4">
        {toggles.map((sec) => {
          // Sprawdzamy czy ten przycisk jest aktywny
          // @ts-ignore
          const isActive = selected === sec.id;

          return (
            <button
              key={sec.id}
              type="button" // Ważne: type="button", żeby nie wysłał formularza!
              onClick={() => handleToggle(sec.id as string)}
              className={`
                flex-1 p-4 rounded-xl border-2 transition-all duration-200 group relative overflow-hidden
                ${isActive 
                  ? `bg-${sec.color}-500/10 border-${sec.color}-500 shadow-[0_0_20px_rgba(0,0,0,0.3)] shadow-${sec.color}-500/20` 
                  : "bg-slate-900 border-slate-800 hover:border-slate-600 opacity-60 hover:opacity-100"}
              `}
            >
              {/* Ikona / Skrót */}
              <div className={`text-3xl font-black mb-1 transition-colors ${isActive ? `text-${sec.color}-400` : "text-white"}`}>
                {sec.label}
              </div>
              
              {/* Pełna nazwa */}
              <div className={`text-xs font-medium uppercase tracking-wider ${isActive ? `text-${sec.color}-300` : "text-slate-500"}`}>
                {sec.label.split(' - ')[1] || sec.label}
              </div>

              {/* Kropka statusu (tylko gdy aktywny) */}
              {isActive && (
                <div className={`absolute top-3 right-3 w-2 h-2 rounded-full bg-${sec.color}-500 shadow-[0_0_10px_currentColor]`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Wyświetlanie informacji o trybie ogólnym */}
      {selected === 'other' && (
        <div className="mt-4 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-center animate-in fade-in">
          <p className="text-sm text-slate-400">
            Wybrano: <span className="text-white font-bold">Wspólne Spotkanie (Wszystkie Sekcje)</span>
          </p>
        </div>
      )}

      {/* UKRYTY INPUT - To on wysyła dane do serwera! */}
      <input type="hidden" name="section" value={selected} />
    </div>
  );
}