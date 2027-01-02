"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType, EmblaEventType } from "embla-carousel";
import WheelGestures from "embla-carousel-wheel-gestures";
import { SCENTS, mixHex, type Scent } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

const TWEEN_FACTOR = 0.28;
const PARALLAX_FACTOR = 0.35;

function accentFor(scent: Scent): string {
  const t = scent.id === "violet-ink" || scent.id === "oxblood" ? 0.45 : 0.2;
  return mixHex(scent.hex, "#FFFFFF", t);
}

function numberWithinRange(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

function padIndex(i: number, total: number): string {
  return `${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

function ScentDetail({
  scent,
  accent,
  reduced,
}: {
  scent: Scent;
  accent: string;
  reduced: boolean;
}) {
  return (
    <div
      key={scent.id}
      className={`scent-carousel-detail${reduced ? " is-reduced" : ""}`}
    >
      <h2 className="scent-carousel-name" style={{ color: accent }}>
        {scent.name}
      </h2>
      <span
        className="scent-carousel-rule"
        style={{ backgroundColor: accent }}
        aria-hidden
      />
      <p className="scent-carousel-lines">
        {scent.lineA}
        <br />
        {scent.lineB}
      </p>
      <div className="scent-carousel-notes">
        <p style={{ color: accent }}>Top — {scent.top}</p>
        <p>Heart — {scent.heart}</p>
        <p>Base — {scent.base}</p>
      </div>
    </div>
  );
}

export function ScentCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const [reduced, setReduced] = useState(false);
  const [selected, setSelected] = useState(0);
  const [glowHex, setGlowHex] = useState(SCENTS[0].hex);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "center",
      skipSnaps: false,
      duration: prefersReducedMotion() ? 0 : 25,
    },
    [
      WheelGestures({
        forceWheelAxis: "x",
      }),
    ],
  );

  useEffect(() => {
    setReduced(prefersReducedMotion());
  }, []);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const i = emblaApi.selectedScrollSnap();
    setSelected(i);
    setGlowHex(SCENTS[i].hex);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const section = sectionRef.current;
      if (!section) return;
      const r = section.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault();
      if (e.key === "ArrowLeft") emblaApi.scrollPrev();
      else emblaApi.scrollNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || reduced) return;

    const slideNodes = emblaApi.slideNodes();
    const frameEls = slideNodes.map(
      (node) => node.querySelector<HTMLElement>(".scent-carousel-slide-frame"),
    );
    const parallaxEls = slideNodes.map(
      (node) => node.querySelector<HTMLElement>(".scent-carousel-parallax"),
    );

    const tweenSlides = (
      api: EmblaCarouselType,
      eventName?: EmblaEventType,
    ) => {
      const engine = api.internalEngine();
      const scrollProgress = api.scrollProgress();
      const slidesInView = api.slidesInView();
      const isScrollEvent = eventName === "scroll";

      api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
        let diffToTarget = scrollSnap - scrollProgress;
        const slidesInSnap = engine.slideRegistry[snapIndex];

        slidesInSnap.forEach((slideIndex) => {
          if (isScrollEvent && !slidesInView.includes(slideIndex)) return;

          if (engine.options.loop) {
            engine.slideLooper.loopPoints.forEach((loopItem) => {
              const target = loopItem.target();
              if (slideIndex === loopItem.index && target !== 0) {
                const sign = Math.sign(target);
                if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress);
                if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress);
              }
            });
          }

          const dist = Math.abs(diffToTarget);
          const tween = numberWithinRange(1 - dist * TWEEN_FACTOR * 3.2, 0, 1);
          const scale = 0.82 + tween * 0.18;
          const opacity = 0.4 + tween * 0.6;
          const blur = (1 - tween) * 4;

          const frame = frameEls[slideIndex];
          if (frame) {
            frame.style.transform = `scale(${scale})`;
            frame.style.opacity = String(opacity);
            frame.style.filter = blur > 0.05 ? `blur(${blur}px)` : "none";
          }

          const parallax = parallaxEls[slideIndex];
          if (parallax) {
            const tx = diffToTarget * PARALLAX_FACTOR * -100;
            parallax.style.transform = `translateX(${tx}%)`;
          }
        });
      });
    };

    const runTweens = () => {
      tweenSlides(emblaApi);
    };

    runTweens();
    emblaApi
      .on("reInit", tweenSlides)
      .on("scroll", tweenSlides)
      .on("slideFocus", tweenSlides);

    return () => {
      emblaApi
        .off("reInit", tweenSlides)
        .off("scroll", tweenSlides)
        .off("slideFocus", tweenSlides);
    };
  }, [emblaApi, reduced]);

  const scent = SCENTS[selected];
  const accent = accentFor(scent);

  return (
    <section
      ref={sectionRef}
      id="scents"
      className="scent-carousel"
      data-colour="#0c0c0c"
      aria-label="Scents"
    >
      <div
        className="scent-carousel-glow"
        aria-hidden
        style={{
          background: `radial-gradient(50vmax 50vmax at 62% 48%, ${glowHex}2e, transparent 72%)`,
        }}
      />
      <div className="scent-carousel-layout">
        <div className="scent-carousel-copy">
          <ScentDetail key={scent.id} scent={scent} accent={accent} reduced={reduced} />
          <div className="scent-carousel-controls">
            <span className="scent-carousel-counter" aria-live="polite">
              {padIndex(selected, SCENTS.length)}
            </span>
            <div className="scent-carousel-arrows">
              <button
                type="button"
                className="scent-carousel-arrow"
                aria-label="Previous scent"
                onClick={scrollPrev}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                  <path
                    d="M11 3L6 9l5 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="scent-carousel-arrow"
                aria-label="Next scent"
                onClick={scrollNext}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                  <path
                    d="M7 3l5 6-5 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="scent-carousel-rail">
          <div className="scent-carousel-viewport" ref={emblaRef}>
            <div className="scent-carousel-track">
              {SCENTS.map((item) => (
                <div className="scent-carousel-slide" key={item.id}>
                  <div className="scent-carousel-slide-frame">
                    <div className="scent-carousel-parallax">
                      <Image
                        src={item.image}
                        alt={`${item.name} eau de parfum`}
                        width={2000}
                        height={2500}
                        quality={90}
                        sizes="(max-width: 820px) 78vw, 32vw"
                        placeholder="blur"
                        blurDataURL={item.blur}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}