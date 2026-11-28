import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import {
  CAMPUS_BANDS,
  CAMPUS_HOTSPOTS,
  CAMPUS_IMAGE,
  CAMPUS_VIEW,
  bandMask,
  hotspotVisibility,
  tForRow,
  viewCenter,
} from "../../lib/design/campus.ts";

const ASSET = fileURLToPath(new URL("../../public/campus/tulas-campus.webp", import.meta.url));

test("hotspots have unique ids and coordinates inside the photo", () => {
  const ids = CAMPUS_HOTSPOTS.map((h) => h.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(CAMPUS_HOTSPOTS.length >= 4);
  for (const h of CAMPUS_HOTSPOTS) {
    assert.ok(h.x > 0 && h.x < 100, `${h.id} x`);
    assert.ok(h.y > 0 && h.y < 100, `${h.id} y`);
    assert.ok(h.label.length > 0 && h.note.length > 0);
  }
});

test("hotspots sit on their landmarks (measured on the cropped photo)", () => {
  const at = (id: string) => CAMPUS_HOTSPOTS.find((h) => h.id === id)!;
  const near = (id: string, x: number, y: number) => {
    const h = at(id);
    assert.ok(Math.abs(h.x - x) <= 3 && Math.abs(h.y - y) <= 3, `${id} at ${h.x},${h.y}`);
  };
  near("water-tower", 11, 55);
  near("cricket", 65, 62);
  near("river", 71, 42);
  near("foothills", 56, 29);
});

test("each hotspot lies in the solid part of the band it belongs to", () => {
  for (const h of CAMPUS_HOTSPOTS) {
    const band = CAMPUS_BANDS.find((b) => b.id === h.band);
    assert.ok(band, `${h.id} band`);
    assert.ok(h.y >= band.solidFrom && h.y <= band.solidTo, `${h.id} in ${band.id}`);
  }
});

test("bands are ordered, well formed and overlap so the masks blend", () => {
  assert.deepEqual(
    CAMPUS_BANDS.map((b) => b.id),
    ["sky", "ridges", "campus"]
  );
  for (const b of CAMPUS_BANDS) {
    assert.ok(b.from <= b.solidFrom && b.solidFrom < b.solidTo && b.solidTo <= b.to, b.id);
    assert.ok(b.from >= 0 && b.to <= 100, b.id);
  }
  assert.equal(CAMPUS_BANDS[0].from, 0);
  assert.equal(CAMPUS_BANDS.at(-1)!.to, 100);
  for (let i = 1; i < CAMPUS_BANDS.length; i++) {
    const prev = CAMPUS_BANDS[i - 1];
    const next = CAMPUS_BANDS[i];
    assert.ok(next.from < prev.solidTo, `${next.id} starts fading in before ${prev.id} ends`);
    // the nearer band is solid by the time the farther one is cut off, so no gap shows
    assert.ok(next.solidFrom <= prev.to, `${prev.id}/${next.id} gap`);
    // the farther away, the slower it moves
    assert.ok(prev.depth > next.depth);
  }
  // the top and bottom of the photo dissolve into the page
  assert.ok(CAMPUS_BANDS[0].solidFrom > 0);
  assert.ok(CAMPUS_BANDS.at(-1)!.solidTo < 100);
});

test("bandMask builds a vertical gradient from the band stops", () => {
  const sky = CAMPUS_BANDS[0];
  assert.equal(
    bandMask(sky),
    `linear-gradient(to bottom, transparent ${sky.from}%, #000 ${sky.solidFrom}%, #000 ${sky.solidTo}%, transparent ${sky.to}%)`
  );
});

test("viewCenter and tForRow are clamped inverses", () => {
  assert.equal(viewCenter(0), CAMPUS_VIEW * 50);
  assert.equal(viewCenter(1), 100 - CAMPUS_VIEW * 50);
  assert.equal(viewCenter(-1), viewCenter(0));
  assert.equal(viewCenter(2), viewCenter(1));
  for (const y of [30, 42, 55, 70]) assert.ok(Math.abs(viewCenter(tForRow(y)) - y) < 1e-9);
  assert.equal(tForRow(0), 0);
  assert.equal(tForRow(100), 1);
  let last = -Infinity;
  for (let t = 0; t <= 1; t += 0.05) {
    const c = viewCenter(t);
    assert.ok(c > last);
    last = c;
  }
});

test("hotspotVisibility is clamped, peaks where the landmark is in frame and is hidden at the far end", () => {
  for (const h of CAMPUS_HOTSPOTS) {
    for (let t = -0.2; t <= 1.2; t += 0.05) {
      const v = hotspotVisibility(t, h.y);
      assert.ok(v >= 0 && v <= 1, `${h.id} t=${t}`);
    }
    assert.equal(hotspotVisibility(tForRow(h.y), h.y), 1, `${h.id} shown when centred`);
    // rises to the peak then falls: never increases after the peak
    const peak = tForRow(h.y);
    let prev = 1;
    for (let t = peak; t <= 1; t += 0.02) {
      const v = hotspotVisibility(t, h.y);
      assert.ok(v <= prev + 1e-9, `${h.id} falls after the peak`);
      prev = v;
    }
    const farEnd = h.y < 50 ? 1 : 0;
    assert.equal(hotspotVisibility(farEnd, h.y), 0, `${h.id} hidden at t=${farEnd}`);
  }
  // mid descent shows the whole campus
  for (const id of ["water-tower", "cricket", "river"]) {
    const h = CAMPUS_HOTSPOTS.find((s) => s.id === id)!;
    assert.equal(hotspotVisibility(0.55, h.y), 1, id);
  }
});

test("CAMPUS_IMAGE matches the cropped asset, which has no dark border", async () => {
  const { data, info } = await sharp(ASSET).raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, CAMPUS_IMAGE.width);
  assert.equal(info.height, CAMPUS_IMAGE.height);
  const columnLuma = (x: number) => {
    let sum = 0;
    for (let y = 0; y < info.height; y++) {
      const i = (y * info.width + x) * info.channels;
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    }
    return sum / info.height;
  };
  // the screenshot border was ~14; real photo edges average well over 100
  assert.ok(columnLuma(0) > 60, `left ${columnLuma(0)}`);
  assert.ok(columnLuma(info.width - 1) > 60, `right ${columnLuma(info.width - 1)}`);
});
