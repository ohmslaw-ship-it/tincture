"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { SCENTS, blendName, inkFor, mixHex, type Scent } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

export function Blend({ onOrder }: { onOrder: () => void }) {
  const [mixA, setMixA] = useState<Scent>(SCENTS[0]);
  const [mixB, setMixB] = useState<Scent>(SCENTS[1]);
  const [mixT, setMixT] = useState(0.5);
  const [label, setLabel] = useState(blendName(SCENTS[0], SCENTS[1], 0.5));
  const fieldRef = useRef<HTMLDivElement>(null);
  const liquidRef = useRef<SVGRectElement>(null);
  const waveRef = useRef<SVGGElement>(null);
  const level = useRef({ y: 118 });
  const mixed = mixHex(mixA.hex, mixB.hex, mixT);
  const name = blendName(mixA, mixB, mixT);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const target = 168 - mixT * 70;
    if (reduced) {
      level.current.y = target;
      liquidRef.current?.setAttribute("y", String(target));
      waveRef.current?.setAttribute("transform", `translate(0 ${target})`);
      return;
    }
    const tween = gsap.to(level.current, {
      y: target,
      duration: 0.9,
      ease: "elastic.out(1, 0.55)",
      onUpdate: () => {
        liquidRef.current?.setAttribute("y", level.current.y.toFixed(2));
        waveRef.current?.setAttribute("transform", `translate(0 ${level.current.y.toFixed(2)})`);
      },
    });
    return () => {
      tween.kill();
    };
  }, [mixT]);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setLabel(name);
      return;
    }
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      setLabel(
        name
          .split("")
          .map((ch, i) => (ch === " " || i < frame - 2 ? ch : glyphs[(i * 7 + frame) % glyphs.length]))
          .join(""),
      );
      if (frame > name.length + 2) {
        window.clearInterval(id);
        setLabel(name);
      }
    }, 28);
    return () => window.clearInterval(id);
  }, [name]);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    let active = false;
    const setFromX = (clientX: number) => {
      const r = field.getBoundingClientRect();
      setMixT(Math.max(0, Math.min(1, (clientX - r.left) / r.width)));
    };
    const down = (e: PointerEvent) => {
      active = true;
      field.setPointerCapture(e.pointerId);
      setFromX(e.clientX);
    };
    const move = (e: PointerEvent) => {
      if (active) setFromX(e.clientX);
    };
    const up = () => {
      active = false;
    };
    field.addEventListener("pointerdown", down);
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerup", up);
    return () => {
      field.removeEventListener("pointerdown", down);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerup", up);
    };
  }, []);

  const choose = (scent: Scent) => {
    if (scent.id === mixA.id || scent.id === mixB.id) return;
    setMixA(mixB);
    setMixB(scent);
  };

  return (
    <section id="blend" className="blend" data-colour={mixed}>
      <div className="blend-head">
        <h2 className="blend-title">Blend your own</h2>
        <p className="blend-hint">Drag to blend</p>
      </div>
      <div
        ref={fieldRef}
        className="blend-stage"
        style={{ color: inkFor(mixed) }}
      >
        <figure className="blend-bottle">
          <Image src={mixA.image} alt={mixA.name} width={2000} height={2500} quality={90} sizes="22vw" />
          <figcaption>{mixA.name}</figcaption>
        </figure>
        <div className="blend-flask" aria-hidden="true">
          <svg viewBox="0 0 220 300">
            <defs>
              <clipPath id="flask-clip">
                <path d="M86 16h48v58l48 168c6 22-10 42-32 42H70c-22 0-38-20-32-42l48-168V16z" />
              </clipPath>
            </defs>
            <g clipPath="url(#flask-clip)">
              <rect ref={liquidRef} x="0" y="118" width="220" height="300" fill={mixed} />
              <g ref={waveRef} transform="translate(0 118)">
                <path
                  className="blend-wave"
                  d="M-40 8 C -10 -8, 20 24, 50 8 S 110 -8, 140 8 S 200 24, 230 8 S 290 -8, 320 8 V 28 H -40 Z"
                  fill={mixed}
                />
              </g>
            </g>
            <path
              d="M86 16h48v58l48 168c6 22-10 42-32 42H70c-22 0-38-20-32-42l48-168V16z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <path d="M78 16h64" stroke="currentColor" strokeWidth="2.5" />
          </svg>
          <p className="blend-name">{label}</p>
        </div>
        <figure className="blend-bottle">
          <Image src={mixB.image} alt={mixB.name} width={2000} height={2500} quality={90} sizes="22vw" />
          <figcaption>{mixB.name}</figcaption>
        </figure>
      </div>
      <div className="blend-controls">
        <div className="blend-tabs" role="tablist" aria-label="Choose two scents">
          {SCENTS.map((scent) => {
            const pressed = scent.id === mixA.id || scent.id === mixB.id;
            return (
              <button
                key={scent.id}
                type="button"
                role="tab"
                aria-selected={pressed}
                className="blend-tab"
                onClick={() => choose(scent)}
              >
                {scent.name}
              </button>
            );
          })}
        </div>
        <label className="blend-slider">
          <span>{mixA.short}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(mixT * 100)}
            aria-label="Blend ratio"
            onChange={(e) => setMixT(Number(e.target.value) / 100)}
          />
          <span>{mixB.short}</span>
        </label>
        <button type="button" className="blend-order" onClick={onOrder}>
          Order this blend
        </button>
      </div>
    </section>
  );
}
