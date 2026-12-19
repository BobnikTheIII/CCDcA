import type { SectionStyle } from "@/lib/sections";

interface StatCardProps {
  icon: string;
  label: string;
  value: number;
  sub: string;
  style: SectionStyle;
}

export default function StatCard({ icon, label, value, sub, style }: StatCardProps) {
  return (
    <div className={`bg-slate-900 p-6 rounded-2xl border ${style.borderColor} shadow-lg relative overflow-hidden`}>
      <div className={`absolute top-0 right-0 p-4 opacity-10 ${style.textStrong} text-6xl font-bold`}>{icon}</div>
      <h3 className="text-slate-400 text-sm uppercase tracking-wider font-bold">{label}</h3>
      <p className="text-5xl font-extrabold text-white mt-2">{value}</p>
      <p className={`${style.textColor} text-xs mt-2`}>{sub}</p>
    </div>
  );
}
