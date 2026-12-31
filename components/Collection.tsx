"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { SCENTS } from "@/lib/colours";

export function Collection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const setWidth = () => {
      ref.current?.style.setProperty(
        "--client",
        `${document.documentElement.clientWidth}px`,
      );
    };
    setWidth();
    window.addEventListener("resize", setWidth);
    return () => window.removeEventListener("resize", setWidth);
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
                fill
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
