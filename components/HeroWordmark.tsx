"use client";

import { useEffect, useRef } from "react";
import { SCENTS } from "@/lib/colours";
import { prefersReducedMotion } from "@/lib/motion";

type Props = {
  active: boolean;
};

export function HeroWordmark({ active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mask = document.createElement("canvas");
    const maskCtx = mask.getContext("2d");
    if (!maskCtx) return;

    let raf = 0;
    let running = true;
    const reduced = prefersReducedMotion();

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = wrap.clientWidth;
      const family =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-display")
          .trim() || "Times New Roman, serif";
      let fontSize = Math.max(64, width * (window.innerWidth >= 2200 ? 0.168 : 0.186));
      maskCtx.font = `400 ${fontSize}px ${family}`;
      const text = "TINCTURE";
      const measured = maskCtx.measureText(text).width || 1;
      fontSize *= (width * 0.998) / measured;
      const height = fontSize * 0.9;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.height = `${height}px`;
      mask.width = canvas.width;
      mask.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.clearRect(0, 0, width, height);
      maskCtx.fillStyle = "#fff";
      maskCtx.font = `400 ${fontSize}px ${family}`;
      maskCtx.textBaseline = "alphabetic";
      maskCtx.fillText(text, 0, fontSize * 0.78);
    };

    const draw = (time: number) => {
      if (!running) return;
      const width = wrap.clientWidth;
      const height = canvas.clientHeight;
      const p = pointer.current;
      p.x += (p.tx - p.x) * 0.06;
      p.y += (p.ty - p.y) * 0.06;

      ctx.clearRect(0, 0, width, height);
      const t = reduced ? 0 : time * 0.00018;
      const leanX = (p.x - 0.5) * 80;
      const leanY = (p.y - 0.5) * 36;

      SCENTS.forEach((chapter, i) => {
        ctx.beginPath();
        const base = (height / SCENTS.length) * i + leanY * (i % 2 === 0 ? 1 : -0.6);
        ctx.moveTo(0, height);
        ctx.lineTo(0, base);
        for (let x = 0; x <= width; x += 8) {
          const wave =
            Math.sin(x * 0.006 + t * (1.1 + i * 0.17) + i) * (28 + i * 5) +
            Math.sin(x * 0.014 - t * 0.8 + i * 1.7) * 16;
          ctx.lineTo(x + leanX * 0.15, base + wave);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = chapter.hex;
        ctx.fill();
      });

      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.current.tx = (e.clientX - rect.left) / rect.width;
      pointer.current.ty = (e.clientY - rect.top) / rect.height;
    };

    const start = async () => {
      await document.fonts.ready;
      fit();
      wrap.dataset.fitted = "1";
      const now = performance.now();
      draw(now);
      if (!reduced) raf = requestAnimationFrame(draw);
      window.setTimeout(() => {
        if (wrap.dataset.placed !== "1") wrap.dataset.placed = "1";
      }, 1500);
    };

    start();
    window.addEventListener("resize", fit);
    wrap.addEventListener("pointermove", onMove);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      wrap.removeEventListener("pointermove", onMove);
    };
  }, [active]);

  return (
    <div ref={wrapRef} className="hero-word">
      <h1 className="sr-only">Tincture</h1>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
