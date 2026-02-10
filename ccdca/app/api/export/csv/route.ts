import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);

  // check sesji
  if (!session || (session.user as any).role !== 'admin') {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // D A N E
  const { data: attendance, error } = await supabaseAdmin
    .from('attendance')
    .select(`
      scanned_at,
      meetings (title, date, section),
      users (username, discord_id)
    `)
    .order('scanned_at', { ascending: false });

  if (error) {
    return new NextResponse("Database Error", { status: 500 });
  }

  // struktura pliku CSV
  const headers = [
    "Data Spotkania",
    "Tytul Spotkania",
    "Sekcja",
    "Discord Username",
    "Discord ID",
    "Czas Zeskanowania"
  ];

  const rows = attendance.map((entry: any) => {
    const meetingDate = new Date(entry.meetings?.date).toLocaleDateString('pl-PL');
    const scannedTime = new Date(entry.scanned_at).toLocaleString('pl-PL');
    
    const escapeCsv = (str: string) => `"${str || ''}"`;

    return [
      escapeCsv(meetingDate),
      escapeCsv(entry.meetings?.title),
      escapeCsv(entry.meetings?.section),
      escapeCsv(entry.users?.username),
      escapeCsv(entry.users?.discord_id),
      escapeCsv(scannedTime),
    ].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="obecnosci_kola_${new Date().toISOString().split('T')[0]}.csv"`,
    },
  });
}