"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS, rollerClip } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function HowItWorks() {
  const rootRef = useRef<HTMLElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const pourRef = useRef<SVGRectElement>(null);
  const brushRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = prefersReducedMotion();
    const wipe = wipeRef.current;
    const pour = pourRef.current;
    const brush = brushRef.current;

    if (reduced) {
      if (wipe) wipe.style.clipPath = "none";
      if (pour) pour.setAttribute("height", "78");
      if (brush) {
        const length = brush.getTotalLength();
        brush.style.strokeDasharray = `${length}`;
        brush.style.strokeDashoffset = "0";
      }
      return;
    }

    const triggers: ScrollTrigger[] = [];

    if (wipe) {
      wipe.style.clipPath = rollerClip(0);
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: wipe,
          start: "top 78%",
          end: "top 38%",
          scrub: 0.55,
        },
        onUpdate: () => {
          wipe.style.clipPath = rollerClip(state.p);
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    }

    if (pour) {
      gsap.set(pour, { attr: { y: 118, height: 0 } });
      const tween = gsap.to(pour, {
        attr: { y: 40, height: 78 },
        ease: "power3.out",
        scrollTrigger: {
          trigger: pour,
          start: "top 80%",
          end: "top 42%",
          scrub: 0.6,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    }

    if (brush) {
      const length = brush.getTotalLength();
      gsap.set(brush, { strokeDasharray: length, strokeDashoffset: length });
      const tween = gsap.to(brush, {
        strokeDashoffset: 0,
        ease: "power2.out",
        scrollTrigger: {
          trigger: brush,
          start: "top 80%",
          end: "top 40%",
          scrub: 0.55,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    }

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  const teal = CHAPTERS[0];
  const persimmon = CHAPTERS[1];
  const oxblood = CHAPTERS[4];

  return (
    <section ref={rootRef} id="how" className="how" data-colour="#101214">
      <h2 className="how-title">How it works</h2>
      <ol className="how-list">
        <li className="how-step">
          <div className="how-stage how-pick" aria-hidden="true">
            <div className="how-wall" />
            <div
              ref={wipeRef}
              className="how-wipe"
              style={{ background: teal.hex }}
            />
          </div>
          <p className="how-label">Pick a colour</p>
        </li>
        <li className="how-step">
          <div className="how-stage how-pour" aria-hidden="true">
            <svg viewBox="0 0 160 180">
              <path
                d="M78 8c0 18 4 28 4 40"
                fill="none"
                stroke={persimmon.hex}
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M40 52h80l-8 96H48L40 52z"
                fill="#E7E2D8"
              />
              <clipPath id="sample-pot">
                <path d="M44 58h72l-7 86H51L44 58z" />
              </clipPath>
              <rect
                ref={pourRef}
                x="44"
                y="118"
                width="72"
                height="0"
                fill={persimmon.hex}
                clipPath="url(#sample-pot)"
              />
            </svg>
          </div>
          <p className="how-label">Get a sample pot</p>
        </li>
        <li className="how-step">
          <div className="how-stage how-paint" aria-hidden="true">
            <svg viewBox="0 0 280 160">
              <rect x="8" y="12" width="264" height="136" fill="#1A1C1E" />
              <path
                ref={brushRef}
                d="M28 92 C 70 40, 110 130, 150 78 S 220 40, 252 96"
                fill="none"
                stroke={oxblood.hex}
                strokeWidth="28"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="how-label">Paint the wall</p>
        </li>
      </ol>
    </section>
  );
}
