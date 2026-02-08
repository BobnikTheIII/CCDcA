// Definicja dostępnych sekcji
export const SECTIONS = {
  ag: {
    id: 'aegis',
    label: 'Aegis',
    color: 'blue', // Dla Tailwind (np. text-blue-400)
    hex: '#3b82f6', // Dla Discorda
    gradient: 'from-blue-600 to-cyan-600',
    borderColor: 'border-blue-500',
    textColor: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    // Przykładowe zdjęcie z Unsplash (możesz podmienić na swoje pliki w public/)
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80', 
  },
  no: {
    id: 'node',
    label: 'Node',
    color: 'emerald', // Zielony (emerald jest ładniejszy niż green w dark mode)
    hex: '#10b981',
    gradient: 'from-emerald-600 to-green-600',
    borderColor: 'border-emerald-500',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
  },
  co: {
    id: 'connect',
    label: 'Connect',
    color: 'orange', // Pomarańczowy
    hex: '#f97316',
    gradient: 'from-orange-600 to-amber-600',
    borderColor: 'border-orange-500',
    textColor: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
  },
  other: {
    id: 'other',
    label: 'Wszystkie Sekcje (Wspólne)',
    short: 'All',
    color: 'slate',
    hex: '#64748b',
    gradient: 'from-slate-600 to-gray-600',
    borderColor: 'border-slate-500',
    textColor: 'text-slate-400',
    bgColor: 'bg-slate-500/10',
    imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
  }
};

// Funkcja pomocnicza do pobierania stylu na podstawie klucza z bazy
export function getSectionStyle(sectionId: string) {
  // @ts-ignore
  return SECTIONS[sectionId] || SECTIONS.other;
}