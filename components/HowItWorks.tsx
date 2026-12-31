"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INGREDIENTS } from "@/lib/colours";
import { prefersReducedMotion, setCurtain } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    n: "01",
    title: "Macerate the botanicals",
    line: "Petals, resins, and peel rest in alcohol.",
    image: INGREDIENTS.botanicals,
    alt: "Botanicals laid out for maceration",
  },
  {
    n: "02",
    title: "Steep for 90 days",
    line: "The liquid takes on colour and weight.",
    image: INGREDIENTS.drop,
    alt: "A drop of tincture falling into the blend",
  },
  {
    n: "03",
    title: "Bottle by hand",
    line: "Each flask is filled, labelled, and sealed.",
    image: INGREDIENTS.pour,
    alt: "Fragrance poured by hand into a bottle",
  },
];

export function HowItWorks() {
  const rootRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const fill = fillRef.current;
    if (!root || !fill) return;
    const reduced = prefersReducedMotion();
    const stages = [...root.querySelectorAll<HTMLElement>(".how-stage")];
    const triggers: ScrollTrigger[] = [];

    stages.forEach((el) => {
      if (reduced) {
        setCurtain(el, 1);
        return;
      }
      setCurtain(el, 0);
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          end: "bottom 80%",
          scrub: 0.7,
          refreshPriority: -1,
        },
        onUpdate: () => setCurtain(el, state.p),
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    });

    if (reduced) {
      gsap.set(fill, { scaleX: 1, scaleY: 1 });
    } else {
      const mobile = window.matchMedia("(max-width: 820px)").matches;
      gsap.set(fill, mobile ? { scaleY: 0, scaleX: 1 } : { scaleX: 0, scaleY: 1 });
      const tween = gsap.to(fill, {
        scaleX: 1,
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
          end: "bottom 55%",
          scrub: 0.7,
          refreshPriority: -1,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    }

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section ref={rootRef} id="steep" className="how" data-colour="#101214">
      <h2 className="how-title">How we steep</h2>
      <div className="how-rail" aria-hidden="true">
        <span ref={fillRef} className="how-fill" />
      </div>
      <ol className="how-list">
        {STEPS.map((step) => (
          <li key={step.n} className="how-step">
            <div className="how-stage">
              <Image
                src={step.image.src}
                alt={step.alt}
                width={1800}
                height={1200}
                sizes="(min-width: 2200px) 28vw, (max-width: 820px) 100vw, 30vw"
                placeholder="blur"
                blurDataURL={step.image.blur}
              />
            </div>
            <p className="how-num">{step.n}</p>
            <h3 className="how-label">{step.title}</h3>
            <p className="how-line">{step.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
