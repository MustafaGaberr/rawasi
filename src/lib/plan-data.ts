export type PlotCategory = "residential" | "commercial";
export type PlotState = "sample-a" | "sample-b";
export type Plot = {
  id: string;
  label: string;
  category: PlotCategory;
  state: PlotState;
  x: number;
  y: number;
  width: number;
  height: number;
};
export const categoryLabels = {
  residential: "سكني تجريبي",
  commercial: "تجاري تجريبي",
};
export const stateLabels = { "sample-a": "نموذج أ", "sample-b": "نموذج ب" };
// Purely abstract sample geometry. Replace this adapter with approved plan and inventory later.
export const demoPlots: Plot[] = Array.from({ length: 24 }, (_, i) => {
  const row = Math.floor(i / 8);
  const col = i % 8;
  return {
    id: `D-${String(i + 1).padStart(2, "0")}`,
    label: `قطعة تجريبية ${i + 1}`,
    category: col > 5 ? "commercial" : "residential",
    state: i % 4 === 0 ? "sample-b" : "sample-a",
    x: 80 + col * 76 + (col > 3 ? 28 : 0),
    y: 78 + row * 108,
    width: 64,
    height: 78,
  };
});
