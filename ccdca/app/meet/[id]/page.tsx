import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { notFound } from "next/navigation";
import QRCode from "react-qr-code";
import Link from "next/link";
import MeetingControls from "@/components/MeetingControls";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function MeetingDetailsPage({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const userRole = (session?.user as any)?.role;

  if (userRole !== 'admin') {
    return <div className="p-10 text-red-500">Brak dostępu.</div>;
  }

  const { data: meeting, error } = await supabaseAdmin
    .from('meetings')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !meeting) {
    return notFound();
  }

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const verifyLink = `${baseUrl}/verify/${meeting.secret_code}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        <Link href="/meet" className="inline-flex items-center text-indigo-400 hover:text-indigo-300 mb-8 transition group">
          <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span> 
          Wróć do panelu
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* LEWA STRONA: Info */}
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold tracking-wider mb-4 border border-indigo-500/20">
              PANEL ADMINISTRATORA
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
              {meeting.title}
            </h1>
            
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-6 backdrop-blur-sm">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">📅</div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Data</p>
                  <p className="text-white font-medium">
                    {new Date(meeting.date).toLocaleString('pl-PL', { 
                      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">📍</div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Lokalizacja</p>
                  <p className="text-white font-medium">{meeting.location}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Do obecności studentów:</p>
                <MeetingControls 
                  verifyLink={verifyLink} 
                  meetingTitle={meeting.title} 
                />
              </div>
            </div>
          </div>

          {/* PRAWA STRONA: QR + Przyciski */}
          <div className="flex flex-col items-center">
            <div className="bg-white p-8 rounded-3xl shadow-2xl shadow-indigo-500/20 w-full max-w-md aspect-square flex items-center justify-center relative">
              
              {/* Tutaj nadajemy ID, żeby skrypt mógł znaleźć ten element */}
              <div style={{ height: "auto", margin: "0 auto", maxWidth: "100%", width: "100%" }}>
                <QRCode
                  id="meeting-qr-code" // <--- WAŻNE ID DLA POBIERANIA
                  size={256}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  value={verifyLink}
                  viewBox={`0 0 256 256`}
                  level="H"
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}