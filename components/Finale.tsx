"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { SCENTS } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

export function Finale({ onOrder }: { onOrder: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = ref.current;
    const title = titleRef.current;
    if (!root || !title) return;
    const bottles = root.querySelectorAll<HTMLElement>(".finale-bottle");
    const cta = root.querySelector<HTMLElement>(".finale-cta");
    if (prefersReducedMotion()) {
      gsap.set(bottles, { y: 0, opacity: 1 });
      gsap.set(cta, { opacity: 1 });
      return;
    }
    gsap.set(bottles, { y: 80, opacity: 0 });
    gsap.set(cta, { opacity: 0, y: 16 });
    const split = new SplitText(title, { type: "chars" });
    gsap.set(split.chars, { yPercent: 110, opacity: 0 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 70%",
        end: "top 20%",
        scrub: 0.6,
        refreshPriority: -1,
      },
    });
    tl.to(bottles, { y: 0, opacity: 1, stagger: 0.12, ease: "none" })
      .to(split.chars, { yPercent: 0, opacity: 1, stagger: 0.03, ease: "none" }, "-=0.1")
      .to(cta, { opacity: 1, y: 0, ease: "none" }, "-=0.15");
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      split.revert();
    };
  }, []);

  return (
    <section ref={ref} className="finale" data-colour="#101214">
      <div className="finale-stage">
        {SCENTS.map((scent) => (
          <div key={scent.id} className="finale-bottle">
            <Image src={scent.image} alt="" width={2000} height={2500} quality={90} sizes="12vw" />
          </div>
        ))}
        <span className="finale-sweep" aria-hidden="true" />
      </div>
      <h2 ref={titleRef} className="finale-title">Find your scent.</h2>
      <button type="button" className="finale-cta" onClick={onOrder}>
        Order a discovery set
      </button>
    </section>
  );
}
