import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { fetchAllRows, supabaseAdmin } from "@/lib/supabaseClient";

interface ExportRow {
  scanned_at: string;
  meetings: { title: string; date: string; section: string | null } | null;
  users: { username: string; discord_id: string } | null;
}

export async function GET() {
  if (!(await getAdminSession())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { data: attendance, error } = await fetchAllRows<ExportRow>((from, to) =>
    supabaseAdmin
      .from("attendance")
      .select("scanned_at, meetings (title, date, section), users (username, discord_id)")
      .order("scanned_at", { ascending: false })
      .order("id")
      .range(from, to)
      .overrideTypes<ExportRow[], { merge: false }>()
  );

  if (error) {
    console.error("Błąd eksportu CSV:", error);
    return new NextResponse("Database Error", { status: 500 });
  }

  const csv = toCsv(
    ["Data Spotkania", "Tytul Spotkania", "Sekcja", "Discord Username", "Discord ID", "Czas Zeskanowania"],
    attendance.map(({ scanned_at, meetings, users }) => [
      meetings && new Date(meetings.date).toLocaleDateString("pl-PL"),
      meetings?.title,
      meetings?.section,
      users?.username,
      users?.discord_id,
      new Date(scanned_at).toLocaleString("pl-PL"),
    ])
  );

  const today = new Date().toISOString().split("T")[0];
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="obecnosci_kola_${today}.csv"`,
    },
  });
}
