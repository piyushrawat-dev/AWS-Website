"use client";

import Image from "next/image";
import { useRef } from "react";
import { MapPin } from "lucide-react";
import campus from "@/public/campus/tulas-campus.webp";
import { CAMPUS_BANDS, CAMPUS_HOTSPOTS, bandMask } from "@/lib/design/campus";
import { cssVars, useScrollVar } from "./use-scroll-var";

const ALT =
  "Aerial view of Tulas University, Dehradun at sunrise: white colonial buildings with terracotta roofs, a circular cricket ground and a water tower reading Tulas Dehradun, with misty Himalayan foothills and a river valley behind";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Interlude between the mission and the build rail: a drone descent onto the campus.
 * Desktop pins the stage and pans one aerial photo from the sky down to the campus (--t);
 * the photo is split into three masked depth bands that drift at different speeds.
 * Below lg it is a normal-flow photo with a light parallax (--m) and a numbered legend.
 */
export function CampusShowcase() {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref);
  useScrollVar(ref, ["start end", "end start"], "--m");

  return (
    <section
      id="campus"
      ref={ref}
      data-tone="dawn"
      aria-labelledby="campus-title"
      className="scene campus relative"
      style={cssVars({ "--t": 0, "--m": 0 })}
    >
      <div className="campus-pin">
        <div className="campus-copy px-[var(--gutter)]">
          <div className="campus-panel">
            <p className="t-eyebrow mb-5 flex items-center gap-3">
              <MapPin aria-hidden className="h-3.5 w-3.5 text-sbg-accent" strokeWidth={2.2} />
              <span className="h-px w-10 bg-sbg-lilac-300" />
              Our home · Dehradun
            </p>
            <h2 id="campus-title" className="t-display text-[clamp(40px,6vw,76px)] text-sbg-ink">
              Built in the <span className="t-serif text-sbg-accent">foothills.</span>
            </h2>
            <p className="t-lead mt-5 max-w-[44ch]">
              The Tulas University campus in Dehradun is where we meet, run our sessions and build our projects
              together, with the Himalayan foothills on the horizon.
            </p>
          </div>
        </div>

        <div className="campus-frame">
          <div
            className="campus-img"
            style={cssVars({ "--ar": `${campus.width} / ${campus.height}`, "--hr": campus.height / campus.width })}
          >
            {CAMPUS_BANDS.map((band) => {
              const mask = bandMask(band);
              const primary = band.id === "campus";
              return (
                <div
                  key={band.id}
                  className="campus-band"
                  data-band={band.id}
                  aria-hidden={primary ? undefined : true}
                  style={{ ...cssVars({ "--depth": band.depth }), maskImage: mask, WebkitMaskImage: mask }}
                >
                  <Image
                    src={campus}
                    alt={primary ? ALT : ""}
                    fill
                    sizes="100vw"
                    quality={75}
                    placeholder="blur"
                    className="object-cover"
                  />
                  {band.id === "ridges" && (
                    <div className="campus-mist" aria-hidden>
                      <span data-mist="1" />
                      <span data-mist="2" />
                      <span data-mist="3" />
                    </div>
                  )}
                </div>
              );
            })}

            <div className="campus-spots" aria-hidden>
              {CAMPUS_HOTSPOTS.map((spot, i) => (
                <div
                  key={spot.id}
                  className="campus-spot"
                  style={cssVars({ left: `${spot.x}%`, top: `${spot.y}%`, "--hy": spot.y })}
                >
                  <span className="campus-spot-num t-pixel">{i + 1}</span>
                  <span className="campus-spot-dot" />
                  <span className="campus-spot-pill surface">
                    <span className="text-[13px] font-semibold text-sbg-ink">{spot.label}</span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sbg-ink-3">{spot.note}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="campus-caption surface">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-sbg-ink">
              Tulas University, Dehradun
            </span>
            <span className="text-[12px] text-sbg-ink-3">Aerial, at sunrise</span>
          </p>
        </div>
      </div>

      <ol className="campus-legend mx-auto max-w-[1240px] px-[var(--gutter)]" aria-label="Landmarks in the photo">
        {CAMPUS_HOTSPOTS.map((spot, i) => (
          <li key={spot.id} className="flex items-baseline gap-3">
            <span className="t-pixel text-sbg-accent" aria-hidden>
              {pad(i + 1)}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-medium text-sbg-ink">{spot.label}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-sbg-ink-3">{spot.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
