"use client";

interface LeaderboardItem {
  rank: number;
  username: string;
  avatar: string | null;
  count: number;
}

export default function AttendanceChart({ data }: { data: LeaderboardItem[] }) {
  if (!data || data.length === 0) return null;

  const maxVal = data[0].count;

  // jakis tam styl narazie gepettonowy (zgaduje ze taki zostanie lol)
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
      
      {/* header */}
      <div className="flex items-center gap-3 mb-8 relative z-10">
        <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/20 text-amber-500 text-2xl">
          🏆
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Liderzy Frekwencji</h2>
          <p className="text-slate-400 text-sm">Najbardziej aktywni członkowie koła.</p>
        </div>
      </div>

      {/* domki w slupsku */}
      <div className="space-y-5 relative z-10">
        {data.map((user) => {
          const widthPercentage = (user.count / maxVal) * 100;
          
          let rankColor = "bg-slate-800 border-slate-700 text-slate-400";
          let barColor = "bg-slate-700";
          let shadow = "";

          if (user.rank === 1) {
            rankColor = "bg-amber-500 text-black border-amber-400 font-bold shadow-[0_0_15px_rgba(245,158,11,0.4)]";
            barColor = "bg-gradient-to-r from-amber-600 to-yellow-500";
            shadow = "shadow-[0_0_20px_rgba(245,158,11,0.2)]";
          } else if (user.rank === 2) {
            rankColor = "bg-slate-300 text-black border-slate-100 font-bold";
            barColor = "bg-gradient-to-r from-slate-400 to-slate-200";
          } else if (user.rank === 3) {
            rankColor = "bg-orange-700 text-orange-100 border-orange-500 font-bold";
            barColor = "bg-gradient-to-r from-orange-800 to-orange-600";
          }

          return (
            <div key={user.rank} className="group">
              
              <div className="flex items-center gap-4 mb-2">
                
                {/* info uzytkownika */}
                <div className="flex items-center gap-3 w-48 flex-shrink-0">
                  <div className={`
                    w-8 h-8 flex items-center justify-center rounded-lg border ${rankColor} z-10 relative
                  `}>
                    {user.rank}
                  </div>
                  
                  {user.avatar ? (
                    <img src={user.avatar} className="w-8 h-8 rounded-full border border-slate-700" alt="av" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-500">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  
                  <span className={`text-sm font-bold truncate ${user.rank === 1 ? 'text-amber-400' : 'text-slate-300'}`}>
                    {user.username}
                  </span>
                </div>

                {/* struktura paska */}
                <div className="flex-grow h-3 bg-slate-950 rounded-full overflow-hidden relative">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out group-hover:brightness-110 ${barColor} ${shadow}`}
                    style={{ width: `${widthPercentage}%` }}
                  />
                </div>

                <div className="w-12 text-right font-mono font-bold text-white">
                  {user.count}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute -bottom-10 -right-10 text-9xl opacity-5 pointer-events-none select-none grayscale rotate-12">
        👑
      </div>
    </div>
  );
}