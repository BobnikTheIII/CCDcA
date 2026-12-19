import { createClient } from "@supabase/supabase-js";

// Klient z pełnymi uprawnieniami, używać tylko po stronie serwera
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const PAGE_SIZE = 1000;

// Supabase oddaje najwyżej 1000 wierszy naraz, więc większe tabele trzeba czytać stronami
export async function fetchAllRows<T>(
  getPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<{ data: T[]; error: unknown }> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await getPage(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) return { data: rows, error };
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return { data: rows, error: null };
  }
}
