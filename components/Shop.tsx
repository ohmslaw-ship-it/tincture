"use client";

import { useState } from "react";
import Image from "next/image";
import { BOTTLE_PRICES, SCENTS } from "@/lib/colours";

export function Shop() {
  const [bottleSize, setBottleSize] = useState<"50ml" | "100ml">("50ml");

  return (
    <section id="shop" className="shop" data-colour="#101214">
      <div className="shop-head">
        <h2 className="shop-title">Bottled by hand.</h2>
        <div className="shop-size" role="group" aria-label="Bottle size">
          <button type="button" aria-pressed={bottleSize === "50ml"} onClick={() => setBottleSize("50ml")}>
            50ml
          </button>
          <button type="button" aria-pressed={bottleSize === "100ml"} onClick={() => setBottleSize("100ml")}>
            100ml
          </button>
        </div>
      </div>
      <div className={`bottle-row${bottleSize === "50ml" ? " is-small" : ""}`}>
        {SCENTS.map((scent) => (
          <article
            key={scent.id}
            className="bottle-card"
            onPointerMove={(e) => {
              const card = e.currentTarget;
              const r = card.getBoundingClientRect();
              const x = (e.clientX - r.left) / r.width - 0.5;
              card.style.setProperty("--tilt", `${(x * 6).toFixed(2)}deg`);
            }}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty("--tilt", "0deg");
            }}
          >
            <div className="bottle-photo" style={{ background: scent.hex }}>
              <Image
                src={scent.image}
                alt={`${scent.name} ${bottleSize}`}
                width={2000}
                height={2500}
                quality={90}
                sizes="(min-width: 2200px) 18vw, (max-width: 820px) 46vw, 18vw"
                placeholder="blur"
                blurDataURL={scent.blur}
              />
              <span className="bottle-sweep" aria-hidden="true" />
            </div>
            <h3 className="bottle-name">{scent.name}</h3>
            <p className="bottle-meta">
              <span>{bottleSize}</span>
              <span>{BOTTLE_PRICES[bottleSize]}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
