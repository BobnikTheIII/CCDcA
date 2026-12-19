import Avatar from "@/components/Avatar";
import { getSectionStyle } from "@/lib/sections";

export interface ActivityEntry {
  scanned_at: string;
  users: { username: string; avatar_url: string | null } | null;
  meetings: { title: string; section: string | null } | null;
}

// logi logi kłody pod nogi
export default function ActivityLog({ entries }: { entries: ActivityEntry[] }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
      <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-800 bg-slate-950/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
        <div className="col-span-4 md:col-span-3">Użytkownik</div>
        <div className="col-span-4 md:col-span-6">Wydarzenie</div>
        <div className="col-span-4 md:col-span-3 text-right">Czas</div>
      </div>

      <div className="divide-y divide-slate-800">
        {entries.map((entry, index) => (
          <ActivityRow key={index} entry={entry} />
        ))}
        {entries.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            Jeszcze nikt się nie wpisał. Czas zagonić studentów na spotkanie!
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityRow({ entry }: { entry: ActivityEntry }) {
  const style = getSectionStyle(entry.meetings?.section);
  const scannedAt = new Date(entry.scanned_at);

  return (
    <div className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-800/50 transition duration-200 group">
      <div className="col-span-4 md:col-span-3 flex items-center gap-3">
        <Avatar
          src={entry.users?.avatar_url}
          name={entry.users?.username}
          className="w-10 h-10 border border-slate-700 text-sm"
        />
        <div>
          <span className="block font-bold text-white text-sm truncate">
            {entry.users?.username || "Nieznany"}
          </span>
          <span className="block text-xs text-slate-500">Potwierdził(a) obecność</span>
        </div>
      </div>

      <div className="col-span-4 md:col-span-6 flex flex-col md:flex-row md:items-center gap-2">
        <span
          className="inline-block w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-slate-700/50"
          style={{ backgroundColor: `${style.hex}15`, color: style.hex, borderColor: `${style.hex}30` }}
        >
          {style.short}
        </span>
        <span className="text-sm text-slate-300 font-medium group-hover:text-white transition-colors truncate">
          {entry.meetings?.title || "Spotkanie usunięte"}
        </span>
      </div>

      <div className="col-span-4 md:col-span-3 text-right">
        <span className="font-mono text-sm text-slate-400 block">
          {scannedAt.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}
        </span>
        <span className="text-xs text-slate-600 block">{scannedAt.toLocaleDateString("pl-PL")}</span>
      </div>
    </div>
  );
}
