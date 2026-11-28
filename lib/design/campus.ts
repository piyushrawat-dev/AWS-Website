// ============================================================
// Campus scene (components/design/CampusShowcase.tsx) — PURE
// ============================================================
//
// The scene is one aerial photo of Tulas University (public/campus/tulas-campus.webp, built by
// scripts/build-campus-image.mjs). On desktop the reader "descends" through it: the photo pans
// from the sky (t = 0) down onto the campus (t = 1), split into three depth bands that move at
// slightly different speeds. Everything here is in percent of the cropped photo.

/** Pixel size of the cropped asset (the test checks this against the real file). */
export const CAMPUS_IMAGE = { width: 1246, height: 1550 } as const;

export type CampusBandId = "sky" | "ridges" | "campus";

/**
 * A horizontal slice of the photo, as percent of its height. The band is transparent above
 * `from`, fades in to `solidFrom`, is solid to `solidTo`, then fades out by `to`. Neighbouring
 * bands overlap on purpose: the overlaps sit in plain sky and in the valley fog, where a few
 * pixels of parallax between two copies of the same photo cannot be seen.
 */
export interface CampusBand {
  id: CampusBandId;
  from: number;
  solidFrom: number;
  solidTo: number;
  to: number;
  /** Extra parallax travel (px) across the whole pan on desktop. Positive = moves slower than the camera. */
  depth: number;
}

export const CAMPUS_BANDS: readonly CampusBand[] = [
  // the top of the sky dissolves into the page background
  { id: "sky", from: 0, solidFrom: 9, solidTo: 24, to: 26, depth: 70 },
  { id: "ridges", from: 17, solidFrom: 24, solidTo: 46, to: 47, depth: 22 },
  // the trees along the bottom edge dissolve into the page background
  { id: "campus", from: 39, solidFrom: 46, solidTo: 90, to: 100, depth: 0 },
];

export interface CampusHotspot {
  id: string;
  label: string;
  note: string;
  /** percent of the photo's width / height, measured on the cropped asset */
  x: number;
  y: number;
  band: CampusBandId;
}

export const CAMPUS_HOTSPOTS: readonly CampusHotspot[] = [
  { id: "foothills", label: "Himalayan foothills", note: "On the horizon", x: 56, y: 29, band: "ridges" },
  { id: "river", label: "River valley in morning fog", note: "Valley floor", x: 71, y: 42, band: "ridges" },
  { id: "water-tower", label: "Tulas Dehradun water tower", note: "Campus landmark", x: 11, y: 55, band: "campus" },
  { id: "cricket", label: "Cricket ground", note: "The big oval", x: 65, y: 62, band: "campus" },
];

/**
 * Nominal share of the photo's height that fits in the viewport on desktop
 * (1440 x 900: 900 / (1440 * 1550 / 1246) is about 0.5). CSS cannot divide lengths,
 * so the stylesheet uses this same constant.
 */
export const CAMPUS_VIEW = 0.5;

/** How far (percent of photo height) from the centre of the view a hotspot is still fully shown, and how long it fades. */
export const HOTSPOT_REACH = 30;
export const HOTSPOT_FEATHER = 8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The photo row (percent of height) at the centre of the viewport after scrolling `t` through the scene. */
export function viewCenter(t: number, view: number = CAMPUS_VIEW): number {
  return (view / 2 + clamp01(t) * (1 - view)) * 100;
}

/** The scroll progress at which photo row `y` sits in the centre of the viewport (clamped to 0..1). */
export function tForRow(y: number, view: number = CAMPUS_VIEW): number {
  return clamp01((y / 100 - view / 2) / (1 - view));
}

/**
 * 0..1: how visible a hotspot at photo row `y` is at scroll progress `t`. Fully shown while it is
 * within HOTSPOT_REACH - HOTSPOT_FEATHER of the centre of the view, then fades out.
 * Mirrored in daylight.css (.campus-spot) with the same constants.
 */
export function hotspotVisibility(t: number, y: number, view: number = CAMPUS_VIEW): number {
  return clamp01((HOTSPOT_REACH - Math.abs(y - viewCenter(t, view))) / HOTSPOT_FEATHER);
}

/** The CSS mask (a vertical linear-gradient) that cuts `band` out of the photo. */
export function bandMask(band: CampusBand): string {
  const stops = [`transparent ${band.from}%`, `#000 ${band.solidFrom}%`, `#000 ${band.solidTo}%`];
  stops.push(band.to >= 100 && band.solidTo >= 100 ? "#000 100%" : `transparent ${band.to}%`);
  return `linear-gradient(to bottom, ${stops.join(", ")})`;
}
