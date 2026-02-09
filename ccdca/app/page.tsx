import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Link from "next/link";

// Definicja kafelków i ich stylów
const dashboardActions = [
  {
    title: "Lista Spotkań",
    desc: "Przeglądaj historię i nadchodzące wydarzenia.",
    color: "group-hover:shadow-blue-500/20 group-hover:border-blue-500/50",
    textColor: "text-blue-400",
    bgGradient: "from-blue-500/10 to-transparent",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
    ),
    href: "/meet", 
  },
  {
    title: "Dodaj Spotkanie",
    desc: "Utwórz nowe wydarzenie i wygeneruj kod QR.",
    color: "group-hover:shadow-emerald-500/20 group-hover:border-emerald-500/50",
    textColor: "text-emerald-400",
    bgGradient: "from-emerald-500/10 to-transparent",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
    ),
    href: "/meet/create",
  },
  {
    title: "Edytuj Spotkanie",
    desc: "Zmień datę, nazwę lub opis wydarzenia.",
    color: "group-hover:shadow-amber-500/20 group-hover:border-amber-500/50",
    textColor: "text-amber-400",
    bgGradient: "from-amber-500/10 to-transparent",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
    ),
    href: "/meet/edit",
  },
  {
    title: "Usuń Spotkanie",
    desc: "Trwale usuń wydarzenie z bazy danych.",
    color: "group-hover:shadow-rose-500/20 group-hover:border-rose-500/50",
    textColor: "text-rose-400",
    bgGradient: "from-rose-500/10 to-transparent",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
    ),
    href: "/meet/delete",
  },
  {
    title: "Statystyki",
    desc: "Analiza frekwencji i aktywności członków.",
    color: "group-hover:shadow-violet-500/20 group-hover:border-violet-500/50",
    textColor: "text-violet-400",
    bgGradient: "from-violet-500/10 to-transparent",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
    ),
    href: "/stats",
  },
  {
    title: "Eksport Danych",
    desc: "Pobierz raporty w formacie CSV lub PDF.",
    color: "group-hover:shadow-cyan-500/20 group-hover:border-cyan-500/50",
    textColor: "text-cyan-400",
    bgGradient: "from-cyan-500/10 to-transparent",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
    ),
    href: "/export",
  },
];

export default async function Home() {
  const session = await getServerSession(authOptions);

  // 1. Sprawdzanie czy zalogowany
  if (!session || !session.user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white p-4 text-center">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Panel Koła Naukowego</h1>
        <p className="mb-8 text-slate-400 max-w-md">
          System monitorowania obecności i zarządzania wydarzeniami. <br/>Zaloguj się, aby uzyskać dostęp.
        </p>
      </div>
    );
  }

  const userRole = session.user.role;

  // 2. Sprawdzanie czy Admin
  if (userRole !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-red-950/20 text-white p-4">
        <div className="bg-red-900/10 border border-red-500/20 p-8 rounded-2xl max-w-lg text-center backdrop-blur-sm">
            <h2 className="text-3xl font-bold text-red-500 mb-2">Brak Dostępu</h2>
            <p className="text-red-200/80 mb-6">
            Cześć, <b>{session.user.name}</b>. Niestety nie masz uprawnień administratora. 
            To jest panel tylko dla zarządu koła.
            </p>
        </div>
      </div>
    );
  }

  // 3. Panel Administratora (Magnificencjo)
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      
      <main className="max-w-6xl mx-auto px-6 py-24">
        
        {/* Sekcja Powitalna */}
        <div className="mb-12">
          <p className="text-1xl font-extrabold text-white tracking-tight mb-0.5">
            <span className="text-emerald-500">bobek@wsiz-cybersecurity</span>:~$ sudo greet --user="{session.user?.name}"
          </p>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight">
            Witaj, <span className="text-transparent bg-white bg-clip-text hover:bg-linear-to-r hover:from-indigo-400 hover:to-cyan-400 transition">{session.user?.name}.</span>
          </h1>
          <p className="text-lg text-slate-400 mt-4 max-w-2xl">
            Centrum dowodzenia kołem naukowym. Zarządzaj spotkaniami, sprawdzaj obecność i analizuj dane w czasie rzeczywistym.
          </p>
        </div>

        {/* Grid Kafelków */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {dashboardActions.map((action, index) => (
            <Link 
              key={index}
              href={action.href}
              className={`
                group relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6 
                transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl cursor-pointer
                ${action.color}
              `}
            >
              {/* Tło gradientowe przy hoverze */}
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-linear-to-br ${action.bgGradient}`} />
              
              {/* Ikona w tle (duża) */}
              <div className={`absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-all duration-500 transform group-hover:scale-110 ${action.textColor}`}>
                 <div className="w-32 h-32">{action.icon}</div>
              </div>

              {/* Treść */}
              <div className="relative z-10">
                <div className={`mb-4 inline-flex items-center justify-center rounded-lg bg-slate-800/50 p-3 ${action.textColor}`}>
                  {action.icon}
                </div>
                <h3 className={`text-xl font-bold text-white mb-2 group-hover:text-white transition-colors`}>
                  {action.title}
                </h3>
                <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
                  {action.desc}
                </p>
              </div>
            </Link>
          ))}

        </div>
      </main>
    </div>
  );
}