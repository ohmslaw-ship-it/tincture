"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INGREDIENTS, rollerClip } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function HowItWorks() {
  const rootRef = useRef<HTMLElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const pourRef = useRef<HTMLDivElement>(null);
  const brushRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const wipe = wipeRef.current;
    const pour = pourRef.current;
    const brush = brushRef.current;
    const triggers: ScrollTrigger[] = [];

    const reveal = (el: HTMLElement | null, from: string) => {
      if (!el) return;
      if (reduced) {
        el.style.clipPath = "none";
        return;
      }
      el.style.clipPath = from;
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 82%",
          end: "top 42%",
          scrub: 0.55,
        },
        onUpdate: () => {
          if (el === pour) {
            const y = (1 - state.p) * 100;
            el.style.clipPath = `inset(${y}% 0 0 0)`;
          } else {
            el.style.clipPath = rollerClip(state.p);
          }
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    };

    reveal(wipe, rollerClip(0));
    reveal(pour, "inset(100% 0 0 0)");
    reveal(brush, rollerClip(0));

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    rootRef.current?.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", refresh, { once: true });
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section ref={rootRef} id="steep" className="how" data-colour="#101214">
      <h2 className="how-title">How we steep</h2>
      <ol className="how-list">
        <li className="how-step">
          <div ref={wipeRef} className="how-stage">
            <Image
              src={INGREDIENTS.botanicals.src}
              alt="Botanicals laid out for maceration"
              fill
              sizes="(min-width: 2200px) 42vw, (max-width: 820px) 100vw, 52vw"
              placeholder="blur"
              blurDataURL={INGREDIENTS.botanicals.blur}
            />
          </div>
          <p className="how-label">Macerate the botanicals</p>
        </li>
        <li className="how-step">
          <div ref={pourRef} className="how-stage">
            <Image
              src={INGREDIENTS.drop.src}
              alt="A drop of tincture falling into the blend"
              fill
              sizes="(min-width: 2200px) 42vw, (max-width: 820px) 100vw, 52vw"
              placeholder="blur"
              blurDataURL={INGREDIENTS.drop.blur}
            />
          </div>
          <p className="how-label">Steep for 90 days</p>
        </li>
        <li className="how-step">
          <div ref={brushRef} className="how-stage">
            <Image
              src={INGREDIENTS.pour.src}
              alt="Fragrance poured by hand into a bottle"
              fill
              sizes="(min-width: 2200px) 42vw, (max-width: 820px) 100vw, 52vw"
              placeholder="blur"
              blurDataURL={INGREDIENTS.pour.blur}
            />
          </div>
          <p className="how-label">Bottle by hand</p>
        </li>
      </ol>
    </section>
  );
}
