// Data layer. Today it reads local mock data. Later, swap each function body for a fetch to the
// NestJS API (Postgres/MySQL behind it); pages and components only use these typed functions.
import { CITIES, PROJECTS, type City, type Project } from "../projects";
import { PLOTS, VIEWBOX } from "../ajdal/plots-data";
import { ARTICLES, type Article } from "../articles";
import type { PlotMapData, PlotRecord, PlotStatus } from "./types";

export async function getCities(): Promise<City[]> { return CITIES; }
export async function getProjects(): Promise<Project[]> { return PROJECTS; }
export async function getCity(slug: string): Promise<City | null> { return CITIES.find((c) => c.slug === slug) ?? null; }
export async function getProject(citySlug: string, slug: string): Promise<Project | null> {
  return PROJECTS.find((p) => p.citySlug === citySlug && p.slug === slug) ?? null;
}
export async function getProjectsByCity(citySlug: string): Promise<Project[]> { return PROJECTS.filter((p) => p.citySlug === citySlug); }

const PLOT_SOURCES: Record<string, () => PlotMapData> = {
  ajdal: () => ({
    viewBox: VIEWBOX,
    statusAsOf: "سبتمبر 2026",
    plots: PLOTS.map(([n, pts, cx, cy, block, area, status, type]): PlotRecord => ({ n, pts, cx, cy, block, area, status: status as PlotStatus, type })),
  }),
};
/** Plot map data for a project, or null when the project has no plot map. */
export async function getPlotMap(projectSlug: string): Promise<PlotMapData | null> { return PLOT_SOURCES[projectSlug]?.() ?? null; }

/** Sales WhatsApp number (placeholder). */
export async function getSalesWhatsapp(): Promise<string> { return "966500000000"; }

/** Blog articles, newest first. */
export async function getArticles(limit?: number): Promise<Article[]> { return limit ? ARTICLES.slice(0, limit) : ARTICLES; }
