// Style dla sekcji.
// Klasy muszą być wypisane w całości: Tailwind nie widzi nazw sklejanych w locie (`bg-${color}-500`).
export const SECTIONS = {
  aegis: {
    label: "Aegis",
    short: "Ae",
    hex: "#3b82f6",
    gradient: "from-blue-600 to-cyan-600",
    borderColor: "border-blue-500",
    textColor: "text-blue-400",
    textSoft: "text-blue-300",
    textStrong: "text-blue-500",
    bgColor: "bg-blue-500/10",
    bgSolid: "bg-blue-500",
    selectedShadow: "shadow-blue-500/20",
    hoverShadow: "hover:shadow-blue-500/10",
    headerAccent: "border-blue-900/50 shadow-blue-900/10",
    badgeBorder: "border-blue-500/20",
    cardHover: "hover:border-blue-500 hover:shadow-blue-500/10",
    titleHover: "group-hover:text-blue-400",
    imageUrl: "images/aegis.png",
  },
  node: {
    label: "Node",
    short: "No",
    hex: "#10b981",
    gradient: "from-emerald-600 to-green-600",
    borderColor: "border-emerald-500",
    textColor: "text-emerald-400",
    textSoft: "text-emerald-300",
    textStrong: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    bgSolid: "bg-emerald-500",
    selectedShadow: "shadow-emerald-500/20",
    hoverShadow: "hover:shadow-emerald-500/10",
    headerAccent: "border-emerald-900/50 shadow-emerald-900/10",
    badgeBorder: "border-emerald-500/20",
    cardHover: "hover:border-emerald-500 hover:shadow-emerald-500/10",
    titleHover: "group-hover:text-emerald-400",
    imageUrl: "images/node.png",
  },
  connect: {
    label: "Connect",
    short: "Co",
    hex: "#f97316",
    gradient: "from-orange-600 to-amber-600",
    borderColor: "border-orange-500",
    textColor: "text-orange-400",
    textSoft: "text-orange-300",
    textStrong: "text-orange-500",
    bgColor: "bg-orange-500/10",
    bgSolid: "bg-orange-500",
    selectedShadow: "shadow-orange-500/20",
    hoverShadow: "hover:shadow-orange-500/10",
    headerAccent: "border-orange-900/50 shadow-orange-900/10",
    badgeBorder: "border-orange-500/20",
    cardHover: "hover:border-orange-500 hover:shadow-orange-500/10",
    titleHover: "group-hover:text-orange-400",
    imageUrl: "images/connect.png",
  },
  // spotkania wspólne dla wszystkich sekcji
  other: {
    label: "Wszystkie Sekcje (Wspólne)",
    short: "All",
    hex: "#64748b",
    gradient: "from-slate-600 to-gray-600",
    borderColor: "border-slate-500",
    textColor: "text-slate-400",
    textSoft: "text-slate-300",
    textStrong: "text-slate-500",
    bgColor: "bg-slate-500/10",
    bgSolid: "bg-slate-500",
    selectedShadow: "shadow-slate-500/20",
    hoverShadow: "hover:shadow-slate-500/10",
    headerAccent: "border-slate-900/50 shadow-slate-900/10",
    badgeBorder: "border-slate-500/20",
    cardHover: "hover:border-slate-500 hover:shadow-slate-500/10",
    titleHover: "group-hover:text-slate-400",
    imageUrl: "images/centrum.png",
  },
};

export type SectionStyle = (typeof SECTIONS)["aegis"];
export type SectionKey = keyof typeof SECTIONS;

/** Sekcje koła do wyboru; "other" oznacza spotkanie wspólne. */
export const CLUB_SECTIONS = ["aegis", "node", "connect"] as const;

/** Zamienia wartość z bazy lub formularza na znaną sekcję. */
export function toSectionKey(value: unknown): SectionKey {
  return typeof value === "string" && Object.hasOwn(SECTIONS, value)
    ? (value as SectionKey)
    : "other";
}

export function getSectionStyle(section: unknown): SectionStyle {
  return SECTIONS[toSectionKey(section)];
}
