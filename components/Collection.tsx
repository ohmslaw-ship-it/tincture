"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCENTS } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function Collection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const setWidth = () => {
      root.style.setProperty("--client", `${document.documentElement.clientWidth}px`);
    };
    setWidth();
    window.addEventListener("resize", setWidth);
    const bits = root.querySelectorAll<HTMLElement>(".collection-head, .collection-card");
    if (prefersReducedMotion()) {
      gsap.set(bits, { autoAlpha: 1, y: 0 });
      return () => window.removeEventListener("resize", setWidth);
    }
    gsap.set(bits, { autoAlpha: 0, y: 28 });
    const tween = gsap.to(bits, {
      autoAlpha: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.06,
      ease: "power3.out",
      scrollTrigger: {
        trigger: root,
        start: "top 82%",
        refreshPriority: -1,
      },
    });
    return () => {
      window.removeEventListener("resize", setWidth);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section ref={ref} id="collection" className="collection" data-colour="#101214">
      <div className="collection-head">
        <h2 className="collection-title">The collection</h2>
      </div>
      <div className="collection-grid">
        {SCENTS.map((scent) => (
          <article
            key={scent.id}
            className="collection-card"
            style={{ ["--scent" as string]: scent.hex, color: scent.ink }}
          >
            <div className="collection-photo">
              <Image
                src={scent.image}
                alt={`${scent.name} eau de parfum`}
                width={2000}
                height={2500}
                quality={90}
                sizes="(min-width: 2200px) 18vw, (max-width: 820px) 72vw, 18vw"
                placeholder="blur"
                blurDataURL={scent.blur}
              />
            </div>
            <span className="collection-shadow" aria-hidden="true" />
            <div className="collection-flood" aria-hidden="true" />
            <div className="collection-meta">
              <h3>{scent.name}</h3>
              <div className="collection-notes">
                <p>Top — {scent.top}</p>
                <p>Heart — {scent.heart}</p>
                <p>Base — {scent.base}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
