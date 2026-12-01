export type PlotStatus = "available" | "reserved" | "sold" | "unknown";
export type PlotRecord = { n: number; pts: string; cx: number; cy: number; block: number; area: number; status: PlotStatus; type: string };
export type ViewBox = { w: number; h: number };
export type PlotMapData = { plots: PlotRecord[]; viewBox: ViewBox; statusAsOf: string };
export type { City, Project } from "../projects";
export type { Article } from "../articles";
