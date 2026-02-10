// style dla sekcji

// na przyszlosc zeby to zrobic poprawnie powinno sie uzyc theme, warto to podmienic przed wystawieniem na produkcje
//bo inaczej nici z pelnej zmiennosci w kodzie docelowym
export const SECTIONS = {
  aegis: {
    id: 'aegis',
    label: 'Aegis',
    short: 'Ae',
    color: 'blue',
    hex: '#3b82f6',
    gradient: 'from-blue-600 to-cyan-600',
    borderColor: 'border-blue-500',
    textColor: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    imageUrl: 'images/aegis.png', 
  },
  node: {
    id: 'node',
    label: 'Node',
    short: 'No',
    color: 'emerald',
    hex: '#10b981',
    gradient: 'from-emerald-600 to-green-600',
    borderColor: 'border-emerald-500',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    imageUrl: 'images/node.png',
  },
  connect: {
    id: 'connect',
    label: 'Connect',
    short: 'Co',
    color: 'orange',
    hex: '#f97316',
    gradient: 'from-orange-600 to-amber-600',
    borderColor: 'border-orange-500',
    textColor: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    imageUrl: 'images/connect.png',
  },
  all: {
    id: 'all',
    label: 'Wszystkie Sekcje (Wspólne)',
    short: 'All',
    color: 'slate',
    hex: '#64748b',
    gradient: 'from-slate-600 to-gray-600',
    borderColor: 'border-slate-500',
    textColor: 'text-slate-400',
    bgColor: 'bg-slate-500/10',
    imageUrl: 'images/centrum.png',
  }
};

// Funkcja pomocnicza do pobierania stylu na podstawie klucza z bazy
export function getSectionStyle(sectionId: string) {
  // @ts-ignore
  return SECTIONS[sectionId] || SECTIONS.all;
}