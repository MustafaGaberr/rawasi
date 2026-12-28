export const RAWASI_PROJECT_FOCUS_EVENT = "rawasi:project-focus" as const;

export type RawasiProjectFocusDetail = {
  citySlug: string;
  projectSlug: string;
};

export function dispatchProjectFocus(detail: RawasiProjectFocusDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<RawasiProjectFocusDetail>(RAWASI_PROJECT_FOCUS_EVENT, {
      detail,
    })
  );
}
