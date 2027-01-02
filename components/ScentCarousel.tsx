"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { horizontalLoop, type HorizontalLoopTimeline } from "@/lib/horizontalLoop";
import { mixHex, SCENTS, type Scent } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

const SCENT_COUNT = SCENTS.length;
const SLIDE_SETS = 2;

function accentFor(scent: Scent): string {
  const mix = scent.id === "violet-ink" || scent.id === "oxblood" ? 0.45 : 0.2;
  return mixHex(scent.hex, "#ffffff", mix);
}

function padIndex(i: number): string {
  return String(i + 1).padStart(2, "0");
}

export function ScentCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const loopRef = useRef<HorizontalLoopTimeline | null>(null);
  const slideRefs = useRef<HTMLElement[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const reducedRef = useRef(false);

  const scentAt = (loopIndex: number) => SCENTS[loopIndex % SCENT_COUNT];

  useEffect(() => {
    reducedRef.current = prefersReducedMotion();
    const section = sectionRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
  if (!section || !track || !viewport) return;

    const gap = () => (window.innerWidth <= 820 ? window.innerWidth * 0.03 : window.innerWidth * 0.03);
    let ctx: gsap.Context;

    const syncText = (scent: Scent, instant: boolean) => {
      const block = textRef.current;
      if (!block) return;
      const name = block.querySelector<HTMLElement>(".scent-carousel-name");
      const lines = block.querySelector<HTMLElement>(".scent-carousel-lines");
      const notes = block.querySelector<HTMLElement>(".scent-carousel-notes");
      const rule = block.querySelector<HTMLElement>(".scent-carousel-rule");
      if (!name || !lines || !notes || !rule) return;
      if (instant || reducedRef.current) {
        gsap.set([name, lines, notes], { opacity: 1, y: 0 });
        name.textContent = scent.name;
        lines.innerHTML = `${scent.lineA}<br />${scent.lineB}`;
        notes.innerHTML = `<p>Top — ${scent.top}</p><p>Heart — ${scent.heart}</p><p>Base — ${scent.base}</p>`;
        rule.style.background = accentFor(scent);
        return;
      }
      gsap
        .timeline()
        .to([name, lines, notes], { opacity: 0, y: 12, duration: 0.22, ease: "power2.in" })
        .add(() => {
          name.textContent = scent.name;
          lines.innerHTML = `${scent.lineA}<br />${scent.lineB}`;
          notes.innerHTML = `<p>Top — ${scent.top}</p><p>Heart — ${scent.heart}</p><p>Base — ${scent.base}</p>`;
          rule.style.background = accentFor(scent);
        })
        .fromTo(
          [name, lines, notes],
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out", stagger: 0.04 },
        );
    };

    const syncGlow = (scent: Scent, instant: boolean) => {
      const glow = glowRef.current;
      if (!glow) return;
      if (instant || reducedRef.current) {
        gsap.set(glow, { background: `radial-gradient(50vmax 50vmax at 62% 50%, ${scent.hex}2e, transparent 70%)` });
        return;
      }
      gsap.to(glow, {
        background: `radial-gradient(50vmax 50vmax at 62% 50%, ${scent.hex}2e, transparent 70%)`,
        duration: 0.65,
        ease: "power2.inOut",
      });
    };

    const updateDepth = () => {
      const slides = slideRefs.current.filter(Boolean);
      if (!slides.length) return;
      const centerX = viewport.getBoundingClientRect().left + viewport.offsetWidth / 2;
      const maxDist = viewport.offsetWidth * 0.55;
      slides.forEach((slide) => {
        const frame = slide.querySelector<HTMLElement>(".scent-carousel-frame");
        const inner = slide.querySelector<HTMLElement>(".scent-carousel-img");
        const rect = slide.getBoundingClientRect();
        const slideCenter = rect.left + rect.width / 2;
        const dist = Math.abs(slideCenter - centerX);
        const t = Math.min(1, dist / maxDist);
        const scale = gsap.utils.interpolate(1, 0.82, t);
        const opacity = gsap.utils.interpolate(1, 0.4, t);
        const blur = reducedRef.current ? 0 : gsap.utils.interpolate(0, 4, t);
        gsap.set(slide, { scale, opacity, filter: blur ? `blur(${blur}px)` : "none" });
        if (inner && !reducedRef.current) {
          const parallax = ((slideCenter - centerX) / maxDist) * 14;
          gsap.set(inner, { x: parallax });
        } else if (inner) {
          gsap.set(inner, { x: 0 });
        }
        if (frame) gsap.set(frame, { transformOrigin: "50% 50%" });
      });
    };

    ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>(".scent-carousel-slide", track);
      slideRefs.current = slides;

      const loop = horizontalLoop(slides, {
        paused: true,
        center: true,
        draggable: !reducedRef.current,
        paddingRight: gap(),
        onChange: (_el, index) => {
          const scentIndex = index % SCENT_COUNT;
          if (scentIndex !== activeRef.current) {
            activeRef.current = scentIndex;
            setActive(scentIndex);
            syncText(scentAt(index), false);
            syncGlow(scentAt(index), false);
          }
        },
      });
      loopRef.current = loop;

      gsap.ticker.add(updateDepth);
      updateDepth();
      syncText(SCENTS[0], true);
      syncGlow(SCENTS[0], true);

      const nav = (dir: 1 | -1) => {
        if (dir === 1) loop.next({ duration: 0.9, ease: "power3.inOut" });
        else loop.previous({ duration: 0.9, ease: "power3.inOut" });
      };

      const onKey = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          nav(1);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          nav(-1);
        }
      };

      let wheelLock = false;
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
        if (wheelLock) return;
        if (Math.abs(e.deltaX) < 8) return;
        wheelLock = true;
        window.setTimeout(() => {
          wheelLock = false;
        }, 420);
        nav(e.deltaX > 0 ? 1 : -1);
      };

      section.addEventListener("keydown", onKey);
      viewport.addEventListener("wheel", onWheel, { passive: true });

      const prev = section.querySelector<HTMLButtonElement>(".scent-carousel-prev");
      const next = section.querySelector<HTMLButtonElement>(".scent-carousel-next");
      prev?.addEventListener("click", () => nav(-1));
      next?.addEventListener("click", () => nav(1));

      return () => {
        section.removeEventListener("keydown", onKey);
        viewport.removeEventListener("wheel", onWheel);
        gsap.ticker.remove(updateDepth);
        loop.draggable?.kill();
      };
    }, section);

    return () => ctx.revert();
  }, []);

  const slides = Array.from({ length: SLIDE_SETS }, (_, set) =>
    SCENTS.map((scent) => ({ scent, key: `${scent.id}-${set}` })),
  ).flat();

  const currentScent = SCENTS[active];

  return (
    <section
      ref={sectionRef}
      id="scents"
      className="scent-carousel"
      data-colour="#0c0c0c"
      aria-label="Scent collection"
      tabIndex={0}
    >
      <div ref={glowRef} className="scent-carousel-glow" aria-hidden="true" />
      <div className="scent-carousel-inner">
        <div ref={textRef} className="scent-carousel-copy">
          <h2 className="scent-carousel-name">{currentScent.name}</h2>
          <div
            className="scent-carousel-rule"
            style={{ background: accentFor(currentScent) }}
          />
          <p className="scent-carousel-lines">
            {currentScent.lineA}
            <br />
            {currentScent.lineB}
          </p>
          <div className="scent-carousel-notes">
            <p>Top — {currentScent.top}</p>
            <p>Heart — {currentScent.heart}</p>
            <p>Base — {currentScent.base}</p>
          </div>
          <div className="scent-carousel-ui">
            <button type="button" className="scent-carousel-prev" aria-label="Previous scent">
              <span aria-hidden="true" />
            </button>
            <button type="button" className="scent-carousel-next" aria-label="Next scent">
              <span aria-hidden="true" />
            </button>
            <p className="scent-carousel-counter" aria-live="polite">
              {padIndex(active)} / {String(SCENT_COUNT).padStart(2, "0")}
            </p>
          </div>
        </div>
        <div ref={viewportRef} className="scent-carousel-viewport">
          <div ref={trackRef} className="scent-carousel-track">
            {slides.map(({ scent, key }) => (
              <div key={key} className="scent-carousel-slide" data-scent={scent.id}>
                <div className="scent-carousel-frame">
                  <span className="scent-carousel-img">
                    <Image
                      src={scent.image}
                      alt={`${scent.name} eau de parfum`}
                      width={2000}
                      height={2500}
                      quality={90}
                      sizes="(max-width: 820px) 78vw, 28vw"
                      placeholder="blur"
                      blurDataURL={scent.blur}
                    />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}