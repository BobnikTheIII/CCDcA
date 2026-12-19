function csvCell(value: string | null | undefined): string {
  let text = value ?? "";
  // Nick typu "=HYPERLINK(...)" Excel potraktowałby jak formułę
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/** Składa plik CSV z BOM, dzięki któremu Excel poprawnie czyta polskie znaki. */
export function toCsv(headers: string[], rows: (string | null | undefined)[][]): string {
  return "\uFEFF" + [headers.join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\n");
}
