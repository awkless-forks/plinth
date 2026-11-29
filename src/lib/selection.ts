// pure row-selection helpers: no runes, so `bun test` can import them

export type StepKey = "up" | "down" | "home" | "end";

// the selected row if the list still has one, else -1: the list can shrink or re-sort under the selection
export const fitSel = (at: number, count: number) => (at >= 0 && count ? Math.min(at, count - 1) : -1);

// the row a key moves to; with nothing selected ↓ starts at the top and ↑ at the foot, so the first
// press lands on a row instead of doing nothing
export function stepSel(at: number, count: number, key: StepKey): number {
  if (count === 0) return -1;
  if (key === "home") return 0;
  if (key === "end") return count - 1;
  if (at < 0) return key === "down" ? 0 : count - 1;
  return key === "down" ? Math.min(count - 1, at + 1) : Math.max(0, at - 1);
}
