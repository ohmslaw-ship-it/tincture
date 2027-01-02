"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCENTS, type Scent } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const COUNT = SCENTS.length;
const DESKTOP_SEGMENT_VH = 1.2;
const HOLD = 0.45;
const REVEAL_END = 0.35;
const NAME_AT = 0.35;
const NOTES_AT = 0.45;
const TEXT_OUT = 0.06;
const SCRUB = 1.5;

const ROMAN = ["I", "II", "III", "IV", "V"] as const;

type Corner = "bl" | "br" | "tl" | "tr";

type Art = {
  scale: number;
  objectPosition: string;
  copy: Corner;
  index: Corner;
};

const ART: Record<string, Art> = {
  "salt-harbour": {
    scale: 1,
    objectPosition: "50% 50%",
    copy: "bl",
    index: "tr",
  },
  "persimmon-smoke": {
    scale: 1.35,
    objectPosition: "50% 52%",
    copy: "br",
    index: "tl",
  },
  "violet-ink": {
    scale: 1.15,
    objectPosition: "62% 48%",
    copy: "tl",
    index: "br",
  },
  "wet-lichen": {
    scale: 1,
    objectPosition: "50% 50%",
    copy: "bl",
    index: "tr",
  },
  oxblood: {
    scale: 1.6,
    objectPosition: "50% 28%",
    copy: "br",
    index: "tl",
  },
};

function noteLabel(s: string) {
  return s.split(",")[0]?.trim() ?? s;
}

function notesLine(scent: Scent) {
  return `${noteLabel(scent.top)} · ${noteLabel(scent.heart)} · ${noteLabel(scent.base)}`;
}

function segmentVh() {
  if (typeof window === "undefined") return DESKTOP_SEGMENT_VH;
  return window.matchMedia("(max-width: 767px)").matches ? 1 : DESKTOP_SEGMENT_VH;
}

type Props = {
  ready: boolean;
  reduced?: boolean;
};

export function PanelsMask({ ready, reduced = false }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) return;

    const motionOff = reduced || prefersReducedMotion();
    const panels = gsap.utils.toArray<HTMLElement>(".sc-panel", root);

    const paintText = (p: number, segFloor: number, local: number) => {
      const panel = panels[p];
      const name = panel?.querySelector<HTMLElement>(".sc-name");
      const notes = panel?.querySelector<HTMLElement>(".sc-notes");
      const idxEl = panel?.querySelector<HTMLElement>(".sc-idx");
      if (!name || !notes || !idxEl) return;

      let nameOpacity = 0;
      let notesOpacity = 0;
      let yName = 16;
      let yNotes = 16;

      if (segFloor > p) {
        if (segFloor === p + 1 && local < TEXT_OUT) {
          const out = 1 - local / TEXT_OUT;
          nameOpacity = out;
          notesOpacity = out;
        }
      } else if (segFloor === p) {
        if (local >= NAME_AT) {
          const nameP = gsap.utils.clamp(0, 1, (local - NAME_AT) / 0.1);
          nameOpacity = nameP;
          yName = (1 - nameP) * 16;
        }
        if (local >= NOTES_AT) {
          const notesP = gsap.utils.clamp(0, 1, (local - NOTES_AT) / 0.1);
          notesOpacity = notesP;
          yNotes = (1 - notesP) * 16;
        }
        if (local >= HOLD) {
          nameOpacity = 1;
          notesOpacity = 1;
          yName = 0;
          yNotes = 0;
        }
      }

      gsap.set(name, { opacity: nameOpacity, y: yName });
      gsap.set(notes, { opacity: notesOpacity, y: yNotes });
      gsap.set(idxEl, { opacity: nameOpacity * 0.85 + notesOpacity * 0.15 });
    };

    const paint = (globalP: number) => {
      const segP = globalP * COUNT;
      const idx = Math.min(Math.floor(segP), COUNT - 1);
      const local = segP - idx;
      const segFloor = Math.floor(segP);

      panels.forEach((panel, p) => {
        const art = ART[SCENTS[p].id] ?? ART["salt-harbour"];
        const clip = panel.querySelector<HTMLElement>(".sc-clip");
        const media = panel.querySelector<HTMLElement>(".sc-media");
        if (!clip || !media) return;

        const crop = art.scale;

        if (p > idx) {
          gsap.set(panel, { autoAlpha: p === idx + 1 ? 1 : 0, zIndex: p });
          gsap.set(clip, {
            clipPath: "inset(100% 0 0 0)",
            WebkitClipPath: "inset(100% 0 0 0)",
          });
          gsap.set(media, { scale: crop + 0.06, yPercent: 0, filter: "none" });
        } else if (p === idx) {
          let revealP = 1;
          if (p > 0 && local < REVEAL_END) revealP = local / REVEAL_END;
          const inset = p === 0 ? 0 : (1 - revealP) * 100;
          gsap.set(panel, { autoAlpha: 1, zIndex: p });
          gsap.set(clip, {
            clipPath: `inset(${inset}% 0 0 0)`,
            WebkitClipPath: `inset(${inset}% 0 0 0)`,
          });
          gsap.set(media, {
            scale: p === 0 ? crop : crop + 0.06 * (1 - revealP),
            yPercent: 0,
            filter: "none",
          });
        } else if (p === idx - 1 && idx > 0) {
          const r = local < REVEAL_END ? local / REVEAL_END : 1;
          gsap.set(panel, { autoAlpha: 1, zIndex: p });
          gsap.set(clip, { clipPath: "inset(0 0 0 0)", WebkitClipPath: "inset(0 0 0 0)" });
          gsap.set(media, {
            scale: crop,
            yPercent: -6 * r,
            filter: `brightness(${1 - 0.3 * r})`,
          });
        } else {
          gsap.set(panel, { autoAlpha: 0, zIndex: p });
        }

        paintText(p, segFloor, local);
      });

      root.dataset.colour = SCENTS[idx].hex;
    };

    const paintReduce = (globalP: number) => {
      const segP = globalP * COUNT;
      const idx = Math.min(Math.floor(segP), COUNT - 1);
      const local = segP - idx;

      panels.forEach((panel, p) => {
        const art = ART[SCENTS[p].id] ?? ART["salt-harbour"];
        const clip = panel.querySelector<HTMLElement>(".sc-clip");
        const media = panel.querySelector<HTMLElement>(".sc-media");
        if (!clip || !media) return;

        const dist = Math.abs(segP - p);
        const opacity = dist >= 1 ? 0 : dist <= 0 ? 1 : 1 - dist;
        gsap.set(panel, { opacity, zIndex: p });
        gsap.set(clip, { clipPath: "inset(0 0 0 0)", WebkitClipPath: "inset(0 0 0 0)" });
        gsap.set(media, {
          scale: art.scale,
          yPercent: p < idx ? -6 : 0,
          filter: p < idx ? "brightness(0.7)" : "none",
        });

        const name = panel.querySelector<HTMLElement>(".sc-name");
        const notes = panel.querySelector<HTMLElement>(".sc-notes");
        const idxEl = panel.querySelector<HTMLElement>(".sc-idx");
        const textOn = opacity > 0.55;
        gsap.set(name, { opacity: textOn ? opacity : 0, y: 0 });
        gsap.set(notes, { opacity: textOn ? opacity : 0, y: 0 });
        gsap.set(idxEl, { opacity: textOn ? opacity * 0.5 : 0 });
      });

      root.dataset.colour = SCENTS[idx].hex;
    };

    panels.forEach((panel, p) => {
      const art = ART[SCENTS[p].id] ?? ART["salt-harbour"];
      const clip = panel.querySelector<HTMLElement>(".sc-clip");
      const media = panel.querySelector<HTMLElement>(".sc-media");
      if (!clip || !media) return;
      if (p > 0) {
        gsap.set(clip, { clipPath: "inset(100% 0 0 0)", WebkitClipPath: "inset(100% 0 0 0)" });
        gsap.set(media, { scale: art.scale + 0.06 });
      } else {
        gsap.set(media, { scale: art.scale });
      }
    });

    const driver = { p: 0 };

    if (motionOff) {
      root.classList.add("sc--reduce");
      const tl = gsap.timeline({
        scrollTrigger: {
          id: "scent-stage",
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * COUNT}`,
          scrub: 0,
          refreshPriority: -1,
          invalidateOnRefresh: true,
          onRefresh: () => paintReduce(tl.progress()),
        },
        onUpdate: () => paintReduce(tl.progress()),
      });
      tl.to(driver, { p: 1, duration: 1, ease: "none" });
      paintReduce(0);
      return () => {
        ScrollTrigger.getById("scent-stage")?.kill();
        tl.kill();
      };
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        id: "scent-stage",
        trigger: root,
        start: "top top",
        end: () => `+=${window.innerHeight * COUNT * segmentVh()}`,
        pin: pin,
        scrub: SCRUB,
        refreshPriority: -1,
        invalidateOnRefresh: true,
        onRefresh: () => paint(tl.progress()),
      },
      onUpdate: () => paint(tl.progress()),
    });
    tl.to(driver, { p: 1, duration: 1, ease: "none" });
    paint(0);

    return () => {
      ScrollTrigger.getById("scent-stage")?.kill();
      tl.kill();
    };
  }, [ready, reduced]);

  return (
    <section
      id="scents"
      ref={rootRef}
      className="sc"
      aria-label="Scent collection"
      data-colour={SCENTS[0].hex}
    >
      <div ref={pinRef} className="sc-pin">
        <div className="sc-stack">
          {SCENTS.map((scent, i) => {
            const art = ART[scent.id] ?? ART["salt-harbour"];
            return (
              <article
                key={scent.id}
                className="sc-panel"
                style={{ zIndex: i }}
                data-colour={scent.hex}
              >
                <div className="sc-clip">
                  <div className="sc-media">
                    <Image
                      src={scent.image}
                      alt={`${scent.name} eau de parfum`}
                      width={2000}
                      height={2500}
                      quality={90}
                      sizes="100vw"
                      priority={i === 0}
                      placeholder="blur"
                      blurDataURL={scent.blur}
                      style={{ objectFit: "cover", objectPosition: art.objectPosition }}
                    />
                  </div>
                </div>
                <div className={`sc-copy sc-copy--${art.copy}`}>
                  <h2 className="sc-name">{scent.name}</h2>
                  <p className="sc-notes">{notesLine(scent)}</p>
                </div>
                <p className={`sc-idx sc-idx--${art.index}`} aria-hidden>
                  {ROMAN[i]}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}