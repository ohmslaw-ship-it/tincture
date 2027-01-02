"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { BOTTLE_PRICES, SCENTS, type Scent } from "@/lib/colours";
import { isNarrow, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

const ACCENTS: Record<string, string> = {
  "salt-harbour": "#1F5E66",
  "persimmon-smoke": "#E0562B",
  "violet-ink": "#3B2A6B",
  "wet-lichen": "#8A9A5B",
  oxblood: "#5A1A1F",
};

const SPREAD_OFFSETS = [
  { x: -72, y: -48 },
  { x: 54, y: -64 },
  { x: 88, y: 36 },
  { x: -40, y: 72 },
  { x: 24, y: 96 },
];

type TilePose = { x: number; y: number; scale: number; opacity: number };

function descriptor(scent: Scent) {
  return scent.lineA;
}

export function ScentGrid() {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const accentRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    const grid = gridRef.current;
    const heading = headingRef.current;
    const body = bodyRef.current;
    const detail = detailRef.current;
    if (!root || !pin || !grid || !heading || !body || !detail) return;

    const reduced = prefersReducedMotion();
    const mobile = isNarrow() || window.matchMedia("(max-width: 767px)").matches;

    if (mobile || reduced) {
      root.classList.add("sg--static");
      if (!reduced) {
        const items = gsap.utils.toArray<HTMLElement>(".sg-mobile-item", root);
        items.forEach((el) => gsap.set(el, { opacity: 0, y: 28 }));
        items.forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            onEnter: () => {
              gsap.to(el, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", delay: i * 0.04 });
            },
            once: true,
          });
        });
      }
      return () => {
        ScrollTrigger.getAll().forEach((t) => {
          if (t.trigger instanceof Element && t.trigger.closest(".sg")) t.kill();
        });
      };
    }

    const tiles = gsap.utils.toArray<HTMLElement>(".sg-tile", grid);
    const splits: SplitText[] = [];
    let nameSplit: SplitText | null = null;
    let descSplit: SplitText | null = null;
    let activeIndex = -1;

    const bindSplit = (el: HTMLElement) => {
      const s = SplitText.create(el, { type: "lines", linesClass: "sg-line" });
      splits.push(s);
      return s;
    };

    nameSplit = bindSplit(nameRef.current!);
    descSplit = bindSplit(descRef.current!);

    const swapText = (split: SplitText, el: HTMLElement, text: string, onNext: (s: SplitText) => void) => {
      gsap.to(split.lines, {
        yPercent: -110,
        opacity: 0,
        duration: 0.22,
        stagger: 0.03,
        ease: "power2.in",
        onComplete: () => {
          split.revert();
          el.textContent = text;
          const next = bindSplit(el);
          gsap.set(next.lines, { yPercent: 110, opacity: 0 });
          gsap.to(next.lines, { yPercent: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: "power2.out" });
          onNext(next);
        },
      });
    };

    const setDetail = (index: number, animate: boolean) => {
      const scent = SCENTS[index];
      if (!scent || !accentRef.current || !nameRef.current || !descRef.current || !notesRef.current || !priceRef.current) {
        return;
      }
      if (index === activeIndex) return;

      accentRef.current.style.backgroundColor = ACCENTS[scent.id] ?? scent.hex;

      if (animate && activeIndex >= 0) {
        if (nameSplit) swapText(nameSplit, nameRef.current, scent.name, (s) => { nameSplit = s; });
        if (descSplit) swapText(descSplit, descRef.current, descriptor(scent), (s) => { descSplit = s; });
      } else {
        nameRef.current.textContent = scent.name;
        descRef.current.textContent = descriptor(scent);
      }

      notesRef.current.innerHTML = [
        `<p>Top — ${scent.top}</p>`,
        `<p>Heart — ${scent.heart}</p>`,
        `<p>Base — ${scent.base}</p>`,
      ].join("");
      priceRef.current.textContent = `50 ml · ${BOTTLE_PRICES["50ml"]}`;
      activeIndex = index;
    };

    let layout: { composed: TilePose[]; spread: TilePose[]; focus: TilePose[][] } = {
      composed: [],
      spread: [],
      focus: [],
    };

    const measure = () => {
      grid.classList.remove("sg-grid--absolute");
      tiles.forEach((tile) => {
        tile.style.width = "";
        tile.style.height = "";
        tile.style.left = "";
        tile.style.top = "";
      });

      const gRect = grid.getBoundingClientRect();

      const composed: TilePose[] = tiles.map((tile) => {
        const r = tile.getBoundingClientRect();
        return { x: r.left - gRect.left, y: r.top - gRect.top, scale: 1, opacity: 1 };
      });

      const spread: TilePose[] = composed.map((pose, i) => {
        const o = SPREAD_OFFSETS[i] ?? { x: 0, y: 0 };
        return {
          x: pose.x + o.x,
          y: pose.y + o.y - gRect.height * 0.14,
          scale: 0.9,
          opacity: 1,
        };
      });

      const focus: TilePose[][] = SCENTS.map((_, focusIdx) => {
        const focusW = gRect.width * 0.58;
        const focusH = gRect.height * 0.84;
        const thumbGap = 10;
        const thumbColW = (gRect.width - focusW - thumbGap * 3) / 2;

        return tiles.map((tile, i) => {
          const r = tile.getBoundingClientRect();
          const baseW = r.width;
          const baseH = r.height;
          if (i === focusIdx) {
            const scale = Math.min(focusW / baseW, focusH / baseH);
            return {
              x: 0,
              y: (gRect.height - baseH * scale) / 2,
              scale,
              opacity: 1,
            };
          }
          const others = tiles.map((_, j) => j).filter((j) => j !== focusIdx);
          const thumbIndex = others.indexOf(i);
          const col = thumbIndex % 2;
          const row = Math.floor(thumbIndex / 2);
          const scale = Math.min(thumbColW / baseW, 0.34);
          const tx = focusW + thumbGap + col * (thumbColW + thumbGap);
          const ty = row * (baseH * scale + thumbGap);
          return { x: tx, y: ty, scale, opacity: 0.35 };
        });
      });

      grid.classList.add("sg-grid--absolute");
      tiles.forEach((tile, i) => {
        const r = tile.getBoundingClientRect();
        tile.style.width = `${r.width}px`;
        tile.style.height = `${r.height}px`;
        tile.style.left = `${composed[i].x}px`;
        tile.style.top = `${composed[i].y}px`;
      });

      layout = { composed, spread, focus };
    };

    const applyTile = (i: number, pose: TilePose) => {
      const tile = tiles[i];
      const home = layout.composed[i];
      if (!tile || !home) return;
      gsap.set(tile, {
        x: pose.x - home.x,
        y: pose.y - home.y,
        scale: pose.scale,
        opacity: pose.opacity,
        transformOrigin: "0 0",
      });
    };

    const lerpPose = (a: TilePose, b: TilePose, t: number): TilePose => ({
      x: gsap.utils.interpolate(a.x, b.x, t),
      y: gsap.utils.interpolate(a.y, b.y, t),
      scale: gsap.utils.interpolate(a.scale, b.scale, t),
      opacity: gsap.utils.interpolate(a.opacity, b.opacity, t),
    });

    let lastFocusIdx = -1;

    const paint = (progress: number) => {
      const composeEnd = 0.14;
      const focusStart = 0.14;
      const focusEnd = 0.86;
      const outroStart = 0.86;
      const ease = gsap.parseEase("power2.inOut");

      if (progress <= composeEnd) {
        const t = ease(progress / composeEnd);
        heading.style.opacity = String(1 - t);
        heading.style.transform = `translate(-50%, -50%) scale(${gsap.utils.interpolate(1, 0.7, t)})`;
        detail.style.opacity = "0";
        tiles.forEach((_, i) => applyTile(i, lerpPose(layout.spread[i], layout.composed[i], t)));
        return;
      }

      if (progress >= outroStart) {
        const t = ease((progress - outroStart) / (1 - outroStart));
        detail.style.opacity = String(1 - t);
        const last = layout.focus[SCENTS.length - 1];
        tiles.forEach((_, i) => applyTile(i, lerpPose(last[i], layout.composed[i], t)));
        return;
      }

      heading.style.opacity = "0";
      detail.style.opacity = "1";

      const span = focusEnd - focusStart;
      const segLen = span / SCENTS.length;
      const cursor = progress - focusStart;
      const segIndex = Math.min(SCENTS.length - 1, Math.floor(cursor / segLen));
      const segLocal = (cursor - segIndex * segLen) / segLen;
      const holdRatio = 0.4;
      const transEnd = 1 - holdRatio;

      const toIdx = segIndex;
      const fromPose = (i: number) =>
        segIndex === 0 && segLocal < transEnd ? layout.composed[i] : layout.focus[Math.max(0, segIndex - 1)][i];

      let focusT = 1;
      if (segLocal < transEnd) {
        focusT = ease(segLocal / transEnd);
      }

      if (toIdx !== lastFocusIdx) {
        setDetail(toIdx, lastFocusIdx >= 0);
        lastFocusIdx = toIdx;
      }

      tiles.forEach((_, i) => {
        applyTile(i, lerpPose(fromPose(i), layout.focus[toIdx][i], focusT));
      });
    };

    measure();
    setDetail(0, false);
    lastFocusIdx = 0;

    const driver = { p: 0 };
    const tl = gsap.timeline({
      scrollTrigger: {
        id: "scent-grid",
        trigger: pin,
        start: "top top",
        end: () => `+=${window.innerHeight * 5.2}`,
        pin: true,
        scrub: 1.5,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onRefresh: () => {
          measure();
          paint(tl.progress());
        },
      },
      onUpdate: () => paint(tl.progress()),
    });

    tl.to(driver, { p: 1, duration: 1, ease: "none" });
    paint(0);

    return () => {
      splits.forEach((s) => s.revert());
      nameSplit?.revert();
      descSplit?.revert();
      ScrollTrigger.getById("scent-grid")?.kill();
    };
  }, []);

  return (
    <section id="scents" ref={rootRef} className="sg" data-colour="#0c0c0c" aria-label="The five scents">
      <div ref={pinRef} className="sg-pin">
        <div className="sg-stage">
          <h2 ref={headingRef} className="sg-heading">
            Five colours, poured slowly.
          </h2>
          <div ref={bodyRef} className="sg-body">
            <div ref={gridRef} className="sg-grid">
              {SCENTS.map((scent, i) => (
                <div key={scent.id} className={`sg-tile sg-tile--${i}`}>
                  <Image
                    src={scent.image}
                    alt=""
                    width={1200}
                    height={1500}
                    quality={90}
                    sizes="(min-width: 1200px) 28vw, (min-width: 768px) 32vw, 88vw"
                    placeholder="blur"
                    blurDataURL={scent.blur}
                  />
                </div>
              ))}
            </div>
            <aside ref={detailRef} className="sg-detail" aria-live="polite">
              <span ref={accentRef} className="sg-accent" aria-hidden />
              <h3 ref={nameRef} className="sg-name">
                {SCENTS[0].name}
              </h3>
              <p ref={descRef} className="sg-desc">
                {descriptor(SCENTS[0])}
              </p>
              <div ref={notesRef} className="sg-notes">
                <p>Top — {SCENTS[0].top}</p>
                <p>Heart — {SCENTS[0].heart}</p>
                <p>Base — {SCENTS[0].base}</p>
              </div>
              <p ref={priceRef} className="sg-price">
                50 ml · {BOTTLE_PRICES["50ml"]}
              </p>
            </aside>
          </div>
        </div>
      </div>

      <ul className="sg-mobile" aria-label="Scent list">
        {SCENTS.map((scent) => (
          <li key={scent.id} className="sg-mobile-item">
            <div className="sg-mobile-photo">
              <Image
                src={scent.image}
                alt={`${scent.name} eau de parfum`}
                width={1200}
                height={1500}
                quality={90}
                sizes="100vw"
                placeholder="blur"
                blurDataURL={scent.blur}
              />
            </div>
            <div className="sg-mobile-copy">
              <span
                className="sg-accent"
                style={{ backgroundColor: ACCENTS[scent.id] ?? scent.hex }}
                aria-hidden
              />
              <h3 className="sg-mobile-name">{scent.name}</h3>
              <p className="sg-mobile-desc">{descriptor(scent)}</p>
              <p className="sg-mobile-notes">
                Top — {scent.top}
                <br />
                Heart — {scent.heart}
                <br />
                Base — {scent.base}
              </p>
              <p className="sg-mobile-price">50 ml · {BOTTLE_PRICES["50ml"]}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}