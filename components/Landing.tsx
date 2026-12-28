"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { HeroWordmark } from "@/components/HeroWordmark";
import { HowItWorks } from "@/components/HowItWorks";
import { PaintTin } from "@/components/PaintTin";
import {
  CHAPTERS,
  INK,
  PALETTE,
  TIN_PRICES,
  inkFor,
  mixHex,
  mixName,
  rollerClip,
  type Swatch,
} from "@/lib/colours";
import { isCoarsePointer, isNarrow, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

const LOADER_KEY = "tincture-loader";

export function Landing() {
  const rootRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const clarityRef = useRef<HTMLParagraphElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const chaptersRef = useRef<HTMLElement>(null);
  const paletteRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mixFieldRef = useRef<HTMLDivElement>(null);
  const brushRef = useRef<SVGPathElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const paletteTriggerRef = useRef<ScrollTrigger | null>(null);

  const [ready, setReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [touch, setTouch] = useState(false);
  const [mixA, setMixA] = useState<Swatch>(CHAPTERS[0]);
  const [mixB, setMixB] = useState<Swatch>(CHAPTERS[1]);
  const [mixT, setMixT] = useState(0.42);
  const [cursorOn, setCursorOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tinSize, setTinSize] = useState<"1L" | "2.5L">("1L");
  const menuOpenRef = useRef(false);

  const mixed = mixHex(mixA.hex, mixB.hex, mixT);
  const mixedInk = inkFor(mixed);
  const mixedName = mixName(mixA, mixB, mixT);

  useEffect(() => {
    const motionOff = prefersReducedMotion();
    const coarse = isCoarsePointer() || isNarrow();
    setReduced(motionOff);
    setTouch(coarse);
    const seen = sessionStorage.getItem(LOADER_KEY) === "1";
    if (motionOff || seen) {
      setShowLoader(false);
      setReady(true);
    }
    if (!coarse && !motionOff) setCursorOn(true);
  }, []);

  useEffect(() => {
    if (!showLoader || reduced) return;
    const loader = loaderRef.current;
    if (!loader) return;
    const drop = loader.querySelector(".loader-drop");
    const splash = loader.querySelector(".loader-splash");
    const word = loader.querySelector(".loader-word");
    const wipe = loader.querySelector(".loader-wipe");
    gsap.set(drop, { y: "-42vh", scale: 0.7 });
    const tl = gsap.timeline({
      defaults: { ease: "power4.out" },
      onComplete: () => {
        sessionStorage.setItem(LOADER_KEY, "1");
        setShowLoader(false);
        setReady(true);
      },
    });
    tl.to(drop, { y: 0, scale: 1, duration: 0.42, ease: "power3.in" })
      .to(drop, { scaleX: 1.8, scaleY: 0.35, duration: 0.12, ease: "power2.out" })
      .to(splash, { opacity: 1, scale: 7.5, duration: 0.28 }, "<")
      .to(drop, { opacity: 0, duration: 0.12 }, "<")
      .to(word, { opacity: 1, y: 0, duration: 0.32 }, "-=0.08")
      .to(wipe, { y: "0%", duration: 0.28, ease: "power4.inOut" }, "+=0.08")
      .to(loader, { yPercent: -100, duration: 0.38, ease: "power4.inOut" });
    return () => {
      tl.kill();
    };
  }, [showLoader, reduced]);

  useEffect(() => {
    if (!ready) return;
    const root = rootRef.current;
    if (!root) return;

    let lenis: Lenis | null = null;
    let ticker: ((time: number) => void) | null = null;
    const splits: SplitText[] = [];

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      ticker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
    }

    if (tagRef.current && !reduced) {
      const split = new SplitText(tagRef.current, { type: "chars,words" });
      splits.push(split);
      gsap.from(split.chars, {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.018,
        ease: "power4.out",
        delay: 0.05,
      });
    }

    if (clarityRef.current && !reduced) {
      const split = new SplitText(clarityRef.current, { type: "chars,words" });
      splits.push(split);
      gsap.from(split.chars, {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.018,
        ease: "power4.out",
        delay: 0.28,
      });
    }

    const chapterEls = gsap.utils.toArray<HTMLElement>(".chapter");
    const chapters = chaptersRef.current;
    if (chapters && chapterEls.length) {
      if (reduced || touch) {
        chapters.classList.add("is-static");
        chapterEls.forEach((el) => {
          el.style.clipPath = "none";
        });
      } else {
        chapterEls.forEach((el, i) => {
          if (i === 0) el.style.clipPath = "none";
          else el.style.clipPath = rollerClip(0);
        });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: chapters,
            start: "top top",
            end: () => `+=${window.innerHeight * chapterEls.length}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
          },
        });
        chapterEls.forEach((el, i) => {
          if (i === 0) return;
          const state = { p: 0 };
          tl.to(state, {
            p: 1,
            duration: 1,
            ease: "none",
            onUpdate: () => {
              el.style.clipPath = rollerClip(state.p);
            },
          });
          const name = el.querySelector(".chapter-name");
          const copy = el.querySelector(".chapter-copy");
          if (name && copy) {
            tl.fromTo(
              [name, copy],
              { y: 36, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.28, ease: "power4.out" },
              "<0.35",
            );
          }
        });
      }
    }

    const palette = paletteRef.current;
    const track = trackRef.current;
    let paletteTrigger: ScrollTrigger | null = null;
    if (palette && track && !reduced && !touch) {
      const getMax = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -getMax(),
        ease: "none",
        scrollTrigger: {
          trigger: palette,
          start: "top top",
          end: () => `+=${getMax() + window.innerHeight * 0.35}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
      paletteTrigger = tween.scrollTrigger ?? null;
    }
    paletteTriggerRef.current = paletteTrigger;

    const brush = brushRef.current;
    if (brush) {
      const length = brush.getTotalLength();
      gsap.set(brush, { strokeDasharray: length, strokeDashoffset: reduced ? 0 : length });
      if (!reduced) {
        gsap.to(brush, {
          strokeDashoffset: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".finale",
            start: "top 70%",
            end: "top 20%",
            scrub: 0.6,
          },
        });
      }
    }

    const colourAt = (y: number) => {
      const fields = gsap.utils.toArray<HTMLElement>("[data-colour]");
      let colour = "#E25A2A";
      fields.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) colour = el.dataset.colour || colour;
      });
      return colour;
    };

    let lastY = window.scrollY;
    const onSection = () => {
      const colour = colourAt(window.innerHeight * 0.45);
      const navColour = colourAt(28);
      document.documentElement.style.setProperty("--cursor", colour);
      document.documentElement.style.setProperty("--nav-ink", inkFor(navColour));

      const nav = navRef.current;
      const y = window.scrollY;
      if (nav && !menuOpenRef.current) {
        if (y > lastY + 6 && y > 90) nav.classList.add("is-hidden");
        else if (y < lastY - 6) nav.classList.remove("is-hidden");
      }
      lastY = y;
    };
    window.addEventListener("scroll", onSection, { passive: true });
    onSection();

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      splits.forEach((s) => s.revert());
      ScrollTrigger.getAll().forEach((trigger) => {
        const el = trigger.trigger;
        if (!(el instanceof Element)) return;
        if (
          el.closest(".chapters") ||
          el.closest(".palette") ||
          el.closest(".finale")
        ) {
          trigger.kill();
        }
      });
      window.removeEventListener("scroll", onSection);
      if (ticker) gsap.ticker.remove(ticker);
      lenis?.destroy();
    };
  }, [ready, reduced, touch]);

  useEffect(() => {
    if (!cursorOn) return;
    const cursor = cursorRef.current;
    if (!cursor) return;
    document.body.classList.add("has-cursor");
    gsap.set(cursor, { opacity: 1, xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.28, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.28, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => {
      document.body.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
    };
  }, [cursorOn]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let dragging = false;
    let startX = 0;
    let startTx = 0;
    let lastX = 0;
    let lastT = 0;
    let vx = 0;

    const currentX = () => Number(gsap.getProperty(track, "x")) || 0;
    const maxX = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const down = (e: PointerEvent) => {
      if (touch) return;
      dragging = true;
      track.classList.add("is-dragging");
      startX = e.clientX;
      startTx = currentX();
      lastX = e.clientX;
      lastT = performance.now();
      vx = 0;
      paletteTriggerRef.current?.disable(false);
      track.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      vx = dx / Math.max(16, now - lastT);
      lastX = e.clientX;
      lastT = now;
      const next = Math.min(0, Math.max(-maxX(), startTx + (e.clientX - startX)));
      gsap.set(track, { x: next });
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove("is-dragging");
      const projected = currentX() + vx * 240;
      const next = Math.min(0, Math.max(-maxX(), projected));
      gsap.to(track, {
        x: next,
        duration: 0.9,
        ease: "power4.out",
        onComplete: () => {
          paletteTriggerRef.current?.enable();
        },
      });
    };

    track.addEventListener("pointerdown", down);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
    return () => {
      track.removeEventListener("pointerdown", down);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
    };
  }, [touch, ready]);

  useEffect(() => {
    const field = mixFieldRef.current;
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
      if (!active) return;
      setFromX(e.clientX);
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

  useEffect(() => {
    const btn = ctaRef.current;
    if (!btn || reduced || touch) return;
    const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      if (dist < 140) {
        xTo(dx * 0.28);
        yTo(dy * 0.28);
      } else {
        xTo(0);
        yTo(0);
      }
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduced, touch, ready]);

  const tintPage = (hex: string | null) => {
    document.body.style.background = hex ?? INK;
  };

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    menuOpenRef.current = false;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  const toggleMenu = () => {
    setMenuOpen((open) => {
      menuOpenRef.current = !open;
      return !open;
    });
  };

  return (
    <div ref={rootRef} className="site">
      <a className="skip" href="#mix">
        Skip to the mix
      </a>
      {showLoader && (
        <div ref={loaderRef} className="loader" aria-hidden="true">
          <div className="loader-drop" />
          <div className="loader-splash" />
          <div className="loader-word">Tincture</div>
          <div className="loader-wipe" />
        </div>
      )}
      {cursorOn && <div ref={cursorRef} className="cursor" />}

      <header ref={navRef} className={`nav${menuOpen ? " is-open" : ""}`}>
        <a href="#top" onClick={() => scrollTo("top")}>
          Tincture
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#colours" onClick={(e) => { e.preventDefault(); scrollTo("colours"); }}>
            Colours
          </a>
          <a href="#mix" onClick={(e) => { e.preventDefault(); scrollTo("mix"); }}>
            Mix
          </a>
          <a href="#shop" onClick={(e) => { e.preventDefault(); scrollTo("shop"); }}>
            Shop
          </a>
          <a
            className="nav-order"
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("shop");
            }}
          >
            Order samples
          </a>
        </nav>
        <button
          type="button"
          className="nav-menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={toggleMenu}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        {menuOpen && (
          <nav id="mobile-menu" className="nav-drawer" aria-label="Mobile">
            <a href="#colours" onClick={(e) => { e.preventDefault(); scrollTo("colours"); }}>
              Colours
            </a>
            <a href="#mix" onClick={(e) => { e.preventDefault(); scrollTo("mix"); }}>
              Mix
            </a>
            <a href="#shop" onClick={(e) => { e.preventDefault(); scrollTo("shop"); }}>
              Shop
            </a>
            <a
              className="nav-order"
              href="#shop"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("shop");
              }}
            >
              Order samples
            </a>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="hero" data-colour="#E25A2A">
          <HeroWordmark active={ready} />
          <div className="hero-copy">
            <div className="hero-lead">
              <p ref={tagRef} className="hero-tag">
                Colour, poured slowly.
              </p>
              <p ref={clarityRef} className="hero-clarity">
                Small-batch interior paint, mixed to order.
              </p>
            </div>
            <p className="hero-note">
              Five named colours. Mixed by hand. Each one belongs to an hour of the day.
            </p>
          </div>
        </section>

        <section
          id="colours"
          ref={chaptersRef}
          className="chapters"
          aria-label="Colour chapters"
        >
          <div className="chapters-stage">
            {CHAPTERS.map((chapter) => (
              <article
                key={chapter.id}
                className="chapter"
                data-colour={chapter.hex}
                style={{ background: chapter.hex, color: chapter.ink }}
              >
                <h2 className="chapter-name">{chapter.name}</h2>
                <div className="chapter-copy">
                  <p className="chapter-lines">
                    {chapter.lineA}
                    <br />
                    {chapter.lineB}
                  </p>
                  <p className="chapter-hex">{chapter.hex}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="shop" className="shop" data-colour="#101214">
          <div className="shop-head">
            <h2 className="shop-title">Tins, mixed to order.</h2>
            <div className="shop-size" role="group" aria-label="Tin size">
              <button
                type="button"
                aria-pressed={tinSize === "1L"}
                onClick={() => setTinSize("1L")}
              >
                1L
              </button>
              <button
                type="button"
                aria-pressed={tinSize === "2.5L"}
                onClick={() => setTinSize("2.5L")}
              >
                2.5L
              </button>
            </div>
          </div>
          <div className="tin-row">
            {CHAPTERS.map((chapter) => (
              <PaintTin
                key={chapter.id}
                swatch={chapter}
                size={tinSize}
                price={TIN_PRICES[tinSize]}
              />
            ))}
          </div>
        </section>

        <section id="palette" ref={paletteRef} className="palette" data-colour="#E25A2A">
          <div className="palette-pin">
            <div className="palette-head">
              <h2 className="palette-title">The open tin.</h2>
              <p className="palette-hint">Drag the strip. Rest on a colour.</p>
            </div>
            <div ref={trackRef} className="palette-track">
              {PALETTE.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  className="swatch"
                  style={{ background: swatch.hex, color: swatch.ink }}
                  onMouseEnter={() => tintPage(swatch.hex)}
                  onMouseLeave={() => tintPage(null)}
                  onFocus={() => tintPage(swatch.hex)}
                  onBlur={() => tintPage(null)}
                >
                  <span className="swatch-name">{swatch.name}</span>
                  <span className="swatch-hex">{swatch.hex}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="mix" className="mix" data-colour={mixed}>
          <div
            ref={mixFieldRef}
            className="mix-field"
            style={{ background: mixed, color: mixedInk }}
          >
            <h2 className="mix-name">{mixedName}</h2>
            <div className="mix-meta">
              <span>
                {mixA.name} → {mixB.name}
              </span>
              <span>{mixed}</span>
            </div>
            <a
              className="mix-order"
              href="#shop"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault();
                scrollTo("shop");
              }}
            >
              Order this colour
            </a>
          </div>
          <div className="mix-controls">
            <div className="mix-picks" role="group" aria-label="Choose two colours">
              {CHAPTERS.map((swatch) => {
                const pressed = swatch.id === mixA.id || swatch.id === mixB.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    className="mix-pick"
                    aria-pressed={pressed}
                    onClick={() => {
                      if (swatch.id === mixA.id || swatch.id === mixB.id) return;
                      setMixA(mixB);
                      setMixB(swatch);
                    }}
                  >
                    <span className="mix-dot" style={{ background: swatch.hex }} />
                    {swatch.name}
                  </button>
                );
              })}
            </div>
            <div className="mix-slider-row">
              <span>{mixA.name}</span>
              <input
                className="mix-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(mixT * 100)}
                aria-label="Mix ratio"
                onChange={(e) => setMixT(Number(e.target.value) / 100)}
              />
              <span>{mixB.name}</span>
            </div>
          </div>
        </section>

        <HowItWorks />

        <section className="finale" data-colour="#E25A2A">
          <svg className="brush" viewBox="0 0 1200 420" aria-hidden="true">
            <path
              ref={brushRef}
              d="M40 250 C 180 80, 320 340, 470 190 S 760 60, 900 210 S 1080 340, 1160 160"
            />
          </svg>
          <h2 className="finale-title">Find your colour.</h2>
          <button
            ref={ctaRef}
            type="button"
            className="finale-cta"
            onClick={() => scrollTo("shop")}
          >
            Order samples
          </button>
        </section>
      </main>

      <footer className="footer">
        <span>Tincture</span>
        <span>Colour, poured slowly.</span>
        <span>A fictional house, made for the eye.</span>
      </footer>
    </div>
  );
}
