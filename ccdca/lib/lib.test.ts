import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "./csv.ts";
import { parseMeetingForm, toDateTimeLocal } from "./meetingForm.ts";
import { buildLeaderboard, countBySection, summarizeSection } from "./stats.ts";
import type { MeetingWithCount } from "./types.ts";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

test("data przechodzi formularz tam i z powrotem bez przesunięcia", () => {
  for (const local of ["2026-01-15T18:30", "2026-07-15T18:30"]) {
    const { date } = parseMeetingForm(form({ title: "x", date: local }));
    assert.equal(toDateTimeLocal(date), local);
  }
});

test("formularz odrzuca brak tytułu i złą datę, a nieznaną sekcję zamienia na wspólną", () => {
  assert.throws(() => parseMeetingForm(form({ title: " ", date: "2026-01-15T18:30" })));
  assert.throws(() => parseMeetingForm(form({ title: "x", date: "jutro" })));
  const input = parseMeetingForm(form({ title: "x", date: "2026-01-15T18:30", section: "toString" }));
  assert.equal(input.section, "other");
});

test("CSV zabezpiecza cudzysłowy i formuły", () => {
  assert.equal(toCsv(["a", "b"], [['Olek "Q"', "=1+1"], [null, "ok"]]), '\uFEFFa,b\n"Olek ""Q""","\'=1+1"\n"","ok"');
});

test("statystyki sekcji", () => {
  assert.deepEqual(countBySection(["aegis", "aegis", null, "nieznana"]), {
    aegis: 2, node: 0, connect: 0, other: 2,
  });
  const meetings = [
    { section: "aegis", attendance: [{ count: 4 }] },
    { section: "aegis", attendance: [] },
  ] as unknown as MeetingWithCount[];
  const summary = summarizeSection(meetings, "aegis");
  assert.deepEqual([summary?.total, summary?.avg, summary?.max], [4, "2.0", 4]);
  assert.equal(summarizeSection(meetings, "node"), null);
});

test("ranking sortuje po liczbie obecności", () => {
  const entry = (user_id: string) => ({ user_id, users: { username: user_id, avatar_url: null } });
  const board = buildLeaderboard([entry("a"), entry("b"), entry("b")], 1);
  assert.deepEqual(board, [{ rank: 1, username: "b", avatar: null, count: 2 }]);
});
