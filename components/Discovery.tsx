"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCENTS } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function Discovery({ onOrder }: { onOrder: () => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const vials = root.querySelectorAll<HTMLElement>(".vial");
    if (prefersReducedMotion()) {
      gsap.set(vials, { x: 0, rotate: 0, opacity: 1 });
      return;
    }
    gsap.set(vials, { x: (i) => (2 - i) * 18, rotate: (i) => (i - 2) * -2, opacity: 0.35 });
    const tween = gsap.to(vials, {
      x: (i) => (i - 2) * 78,
      rotate: (i) => (i - 2) * 8,
      opacity: 1,
      ease: "none",
      stagger: 0.04,
      scrollTrigger: {
        trigger: root,
        start: "top 80%",
        end: "top 35%",
        scrub: 0.7,
        refreshPriority: -1,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section ref={ref} id="discovery" className="discovery" data-colour="#101214">
      <div className="discovery-vials" aria-hidden="true">
        {SCENTS.map((scent) => (
          <span key={scent.id} className="vial" style={{ ["--scent" as string]: scent.hex }}>
            <span className="vial-liquid" />
          </span>
        ))}
      </div>
      <div className="discovery-copy">
        <h2 className="discovery-title">Discovery set</h2>
        <p>5 × 2ml · ₹1,200</p>
        <button type="button" className="discovery-order" onClick={onOrder}>
          Order the set
        </button>
      </div>
    </section>
  );
}
