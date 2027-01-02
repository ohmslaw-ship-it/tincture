"use client";

import { useEffect, useMemo, useState } from "react";
import LiquidDrag from "@/components/reactbits/LiquidDrag/LiquidDrag";
import { SCENTS, mixHex } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

const BG = "#0c0c0c";

function titleColor(hex: string, id: string): string {
  return mixHex(hex, "#FFFFFF", id === "violet-ink" || id === "oxblood" ? 0.45 : 0.2);
}

export function ScentCarousel() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
  }, []);

  const items = useMemo(
    () =>
      SCENTS.map((scent) => ({
        title: scent.name,
        image: scent.image,
        background: BG,
        color: titleColor(scent.hex, scent.id),
        imageScale: 1.42,
        alt: `${scent.name} eau de parfum`,
      })),
    [],
  );

  return (
    <section
      id="scents"
      className="scent-carousel"
      data-colour={BG}
      aria-label="Scent collection"
    >
      <LiquidDrag
        className="scent-carousel__drag"
        ariaLabel="Scent carousel"
        items={items}
        distortion={0.55}
        dispersion={0.15}
        shine={0.35}
        duration={reduced ? 0.12 : 1}
        rotateImages={false}
        loop
        keyboard
        draggable
        showArrows
        fontFamily='Fraunces, var(--font-display), "Times New Roman", serif'
        fontWeight={400}
        titleSize={0.9}
        maxDpr={2}
        onIndexChange={setIndex}
      />
      <div className="scent-carousel__copy" aria-live="polite" aria-atomic="true">
        {SCENTS.map((s, i) => (
          <article
            key={s.id}
            className="scent-carousel__panel"
            data-active={i === index ? "true" : undefined}
            aria-hidden={i !== index}
          >
            <p className="scent-carousel__lines">
              {s.lineA}
              <br />
              {s.lineB}
            </p>
            <div className="scent-carousel__notes">
              <p>Top — {s.top}</p>
              <p>Heart — {s.heart}</p>
              <p>Base — {s.base}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}