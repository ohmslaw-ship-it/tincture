"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { BOTTLE_PRICES, SCENTS } from "@/lib/colours";
import { isNarrow, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

const BLINDS = 8;
const SEGMENTS = SCENTS.length;
const HOLD = 0.4;
const TRANS = 1 - HOLD;
const SCRUB = 2.25;

const PANEL_ACCENTS: Record<string, string> = {
  "salt-harbour": "#1F5E66",
  "persimmon-smoke": "#E0562B",
  "violet-ink": "#3B2A6B",
  "wet-lichen": "#8A9A5B",
  oxblood: "#5A1A1F",
};

type Props = {
  ready: boolean;
  reduced?: boolean;
};

function padIndex(i: number) {
  return `${String(i + 1).padStart(2, "0")} — ${String(SEGMENTS).padStart(2, "0")}`;
}

export function PanelsMask({ ready, reduced = false }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) return;

    const motionOff = reduced || prefersReducedMotion();
    const layers = gsap.utils.toArray<HTMLElement>(".pm-photo-layer", root);
    const photos = gsap.utils.toArray<HTMLElement>(".pm-photo-inner", root);
    const indexEl = root.querySelector<HTMLElement>(".pm-index");
    const ruleEl = root.querySelector<HTMLElement>(".pm-rule");
    const nameEl = root.querySelector<HTMLElement>(".pm-name");
    const nameMask = root.querySelector<HTMLElement>(".pm-name-mask");
    const descEl = root.querySelector<HTMLElement>(".pm-desc");
    const notesEl = root.querySelector<HTMLElement>(".pm-notes");
    const priceEl = root.querySelector<HTMLElement>(".pm-price");

    const splits: SplitText[] = [];
    let split: SplitText | null = null;

    const setCopy = (idx: number) => {
      const scent = SCENTS[idx];
      const accent = PANEL_ACCENTS[scent.id] ?? scent.hex;
      if (indexEl) indexEl.textContent = padIndex(idx);
      if (ruleEl) ruleEl.style.backgroundColor = accent;
      if (nameEl) nameEl.textContent = scent.name;
      if (descEl) descEl.textContent = scent.lineA;
      if (notesEl) {
        notesEl.innerHTML = [
          `<p>Top — ${scent.top}</p>`,
          `<p>Heart — ${scent.heart}</p>`,
          `<p>Base — ${scent.base}</p>`,
        ].join("");
      }
      if (priceEl) priceEl.textContent = `50 ml · ${BOTTLE_PRICES["50ml"]}`;
      root.dataset.colour = accent;
    };

    const layoutNameSplit = () => {
      if (!nameEl || motionOff) return;
      split?.revert();
      split = new SplitText(nameEl, { type: "lines", linesClass: "pm-line" });
      splits.push(split);
      gsap.set(split.lines, { yPercent: 100 });
    };

    const paintText = (idx: number, transP: number, fromIdx: number) => {
      if (!nameMask || !descEl || !notesEl || !priceEl) return;
      const p = gsap.utils.clamp(0, 1, transP);
      const detailDelay = 0.15;
      const detailP = gsap.utils.clamp(0, 1, (p - detailDelay) / (1 - detailDelay));

      if (motionOff) {
        setCopy(idx);
        gsap.set([nameMask, descEl, notesEl, priceEl], { opacity: 1, y: 0 });
        if (split?.lines) gsap.set(split.lines, { yPercent: 0 });
        return;
      }

      if (p <= 0.001 && idx === fromIdx) {
        setCopy(idx);
        gsap.set(nameMask, { y: 0 });
        gsap.set(descEl, { opacity: 1, y: 0 });
        gsap.set(notesEl, { opacity: 0.7, y: 0 });
        gsap.set(priceEl, { opacity: 1, y: 0 });
        if (split?.lines) gsap.set(split.lines, { yPercent: 0 });
        return;
      }

      setCopy(idx);
      gsap.set(nameMask, { y: `${(1 - p) * 100}%` });
      if (split?.lines) {
        split.lines.forEach((line, i) => {
          const lineP = gsap.utils.clamp(0, 1, (p - i * 0.08) / 0.72);
          gsap.set(line, { yPercent: (1 - lineP) * 100 });
        });
      }
      gsap.set(descEl, { opacity: detailP, y: (1 - detailP) * 14 });
      gsap.set(notesEl, { opacity: detailP * 0.7, y: (1 - detailP) * 12 });
      gsap.set(priceEl, { opacity: detailP, y: (1 - detailP) * 10 });
    };

    const paintPhotos = (globalP: number) => {
      const segP = globalP * SEGMENTS;
      const idx = Math.min(Math.floor(segP), SEGMENTS - 1);
      const local = segP - idx;
      const transP = local < TRANS ? local / TRANS : 1;
      const narrow = isNarrow();

      layers.forEach((layer, i) => {
        const layerBlinds = gsap.utils.toArray<SVGRectElement>(".pm-blind", layer);
        const inner = photos[i];
        let visible = 0;
        let scale = 1;

        if (i === 0) {
          visible = 1;
          scale = 1;
        } else if (i < idx) {
          visible = 1;
          scale = 1;
        } else if (i === idx) {
          visible = transP;
          scale = 1.08 - 0.08 * transP;
        } else {
          visible = 0;
          scale = 1.08;
        }

        if (motionOff) {
          const blending = idx > 0 && local < TRANS;
          const prev = blending ? idx - 1 : idx;
          const fade = blending ? transP : 1;
          const opacity =
            i === prev ? (blending ? 1 - fade : 1) : i === idx ? (blending ? fade : 1) : i < idx ? 1 : 0;
          gsap.set(layer, { opacity, zIndex: i });
          gsap.set(inner, { scale: 1, clipPath: "none", WebkitClipPath: "none" });
          return;
        }

        gsap.set(layer, { opacity: i === 0 || i <= idx ? 1 : 0, zIndex: i });

        if (narrow && i > 0) {
          const inset = (1 - visible) * 100;
          gsap.set(inner, {
            clipPath: `inset(${inset}% 0% 0% 0%)`,
            scale,
            WebkitClipPath: `inset(${inset}% 0% 0% 0%)`,
          });
        } else if (i > 0) {
          layerBlinds.forEach((blind, b) => {
            const blindP = gsap.utils.clamp(0, 1, (visible - b * 0.06) / 0.7);
            blind.setAttribute("height", String(blindP));
          });
          gsap.set(inner, { scale });
        } else {
          gsap.set(inner, { scale: 1 });
        }
      });

      const textIdx = local < TRANS && idx > 0 ? idx : idx;
      const textFrom = local < TRANS && idx > 0 ? idx - 1 : idx;
      const textP = local < TRANS && idx > 0 ? transP : 1;
      paintText(textIdx, textP, textFrom);

      if (indexEl) indexEl.textContent = padIndex(textIdx);
      const accent = PANEL_ACCENTS[SCENTS[textIdx].id] ?? SCENTS[textIdx].hex;
      if (ruleEl) ruleEl.style.backgroundColor = accent;
      root.dataset.colour = accent;
    };

    setCopy(0);
    layoutNameSplit();

    layers.forEach((layer, i) => {
      gsap.set(layer, { zIndex: i });
      if (i > 0) {
        const layerBlinds = gsap.utils.toArray<SVGRectElement>(".pm-blind", layer);
        layerBlinds.forEach((blind) => blind.setAttribute("height", "0"));
        gsap.set(photos[i], { scale: 1.08 });
      }
    });

    const driver = { p: 0 };
    const tl = gsap.timeline({
      scrollTrigger: {
        id: "panels-mask",
        trigger: root,
        start: "top top",
        end: () => `+=${window.innerHeight * SEGMENTS}`,
        pin: pin,
        scrub: motionOff ? 0 : SCRUB,
        invalidateOnRefresh: true,
        onRefresh: () => paintPhotos(tl.progress()),
      },
      onUpdate: () => paintPhotos(tl.progress()),
    });
    tl.to(driver, { p: 1, duration: 1, ease: "none" });
    paintPhotos(0);

    const onResize = () => {
      split?.revert();
      layoutNameSplit();
      paintPhotos(tl.progress());
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      splits.forEach((s) => s.revert());
      ScrollTrigger.getById("panels-mask")?.kill();
      tl.kill();
    };
  }, [ready, reduced]);

  return (
    <section
      id="scents"
      ref={rootRef}
      className="pm"
      aria-label="Scent collection"
      data-colour={PANEL_ACCENTS[SCENTS[0].id]}
    >
      <div ref={pinRef} className="pm-pin">
        <div className="pm-stage">
          <div className="pm-photo-col">
            {SCENTS.map((scent, i) => (
              <div key={scent.id} className="pm-photo-layer" data-layer={i}>
                {i > 0 && (
                  <svg className="pm-mask-def" aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none">
                    <defs>
                      <mask
                        id={`pm-mask-${scent.id}`}
                        maskUnits="objectBoundingBox"
                        maskContentUnits="objectBoundingBox"
                      >
                        {Array.from({ length: BLINDS }, (_, b) => (
                          <rect
                            key={b}
                            className="pm-blind"
                            x={b / BLINDS}
                            y="0"
                            width={1 / BLINDS}
                            height="0"
                            fill="white"
                          />
                        ))}
                      </mask>
                    </defs>
                  </svg>
                )}
                <div
                  className="pm-photo-inner"
                  style={
                    i > 0
                      ? {
                          maskImage: `url(#pm-mask-${scent.id})`,
                          WebkitMaskImage: `url(#pm-mask-${scent.id})`,
                        }
                      : undefined
                  }
                >
                  <Image
                    src={scent.image}
                    alt={`${scent.name} eau de parfum`}
                    width={2000}
                    height={2500}
                    quality={90}
                    sizes="(min-width: 768px) 58vw, 100vw"
                    priority={i === 0}
                    placeholder="blur"
                    blurDataURL={scent.blur}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pm-text-col">
            <p className="pm-index">{padIndex(0)}</p>
            <div
              className="pm-rule"
              style={{ backgroundColor: PANEL_ACCENTS[SCENTS[0].id] }}
            />
            <div className="pm-name-mask">
              <h2 className="pm-name">{SCENTS[0].name}</h2>
            </div>
            <p className="pm-desc">{SCENTS[0].lineA}</p>
            <div className="pm-notes">
              <p>Top — {SCENTS[0].top}</p>
              <p>Heart — {SCENTS[0].heart}</p>
              <p>Base — {SCENTS[0].base}</p>
            </div>
            <p className="pm-price">50 ml · {BOTTLE_PRICES["50ml"]}</p>
          </div>
        </div>
      </div>
    </section>
  );
}