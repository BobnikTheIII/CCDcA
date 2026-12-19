import Link from "next/link";
import type { SectionStyle } from "@/lib/sections";
import { attendanceCount, type SectionSummary } from "@/lib/stats";
import type { MeetingWithCount } from "@/lib/types";

interface SectionColumnProps {
  summary: SectionSummary | null;
  style: SectionStyle;
}

export default function SectionColumn({ summary, style }: SectionColumnProps) {
  if (!summary) {
    return (
      <div className="flex flex-col h-full gap-4 opacity-50">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg">
          <h3 className={`text-xl font-bold ${style.textColor}`}>{style.label}</h3>
          <p className="text-slate-500 text-sm mt-1">Brak danych do wyświetlenia</p>
        </div>
        <div className="grow rounded-2xl bg-slate-900/30 border border-slate-800 border-dashed"></div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-4 ${style.bgColor} border ${style.borderColor} rounded-2xl p-0 shadow-lg`}>
      <div className={`relative overflow-hidden bg-slate-900 p-6 rounded-2xl border-b ${style.headerAccent} shadow-lg`}>
        <div className={`absolute -top-2 -right-2 text-8xl font-black opacity-5 ${style.textStrong} select-none pointer-events-none`}>
          {style.label}
        </div>

        <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2 relative z-10">
          {style.label}
        </h3>
        <p className={`text-xs font-bold uppercase tracking-wider ${style.textColor} mb-6 relative z-10`}>
          Podsumowanie Frekwencji
        </p>

        <div className="grid grid-cols-3 gap-4 relative z-10">
          <Figure label="Obecności" value={summary.total} />
          <Figure label="Średnia" value={summary.avg} className="border-l border-white/5" />
          <Figure label="Rekord" value={summary.max} className="border-l border-white/5" valueColor={style.textColor} />
        </div>
      </div>

      <div className="rounded-2xl pt-0 p-4 max-h-[600px] overflow-y-auto custom-scrollbar flex flex-col gap-3">
        {summary.meetings.map((meeting) => (
          <SectionMeetingCard key={meeting.id} meeting={meeting} style={style} />
        ))}
      </div>
    </div>
  );
}

interface FigureProps {
  label: string;
  value: number | string;
  className?: string;
  valueColor?: string;
}

function Figure({ label, value, className = "", valueColor = "text-white" }: FigureProps) {
  return (
    <div className={`text-center ${className}`}>
      <div className={`text-3xl font-extrabold ${valueColor}`}>{value}</div>
      <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">{label}</div>
    </div>
  );
}

function SectionMeetingCard({ meeting, style }: { meeting: MeetingWithCount; style: SectionStyle }) {
  return (
    <Link
      href={`/meet/${meeting.id}`}
      className={`
        group block bg-slate-900 border border-slate-800 p-5 rounded-xl
        hover:shadow-lg ${style.cardHover}
        hover:-translate-y-1 transition-all duration-300 relative overflow-hidden
      `}
    >
      <div className={`absolute top-0 left-0 w-1 h-full ${style.bgSolid} opacity-0 group-hover:opacity-100 transition-opacity`}></div>

      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-mono text-slate-500">
          {new Date(meeting.date).toLocaleDateString("pl-PL", { day: "numeric", month: "long" })}
        </span>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${style.bgColor} ${style.textColor} border ${style.badgeBorder}`}>
          <span>👥</span>
          <span>{attendanceCount(meeting)}</span>
        </div>
      </div>

      <h4 className="font-bold text-white text-lg leading-tight group-hover:text-indigo-200 transition-colors line-clamp-2 mb-1">
        {meeting.title}
      </h4>
      <p className="text-xs text-slate-500 truncate">📍 {meeting.location}</p>
    </Link>
  );
}
