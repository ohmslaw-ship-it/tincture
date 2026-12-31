"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HeroPhoto } from "@/components/HeroPhoto";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { HeroWordmark } from "@/components/HeroWordmark";
import { HowItWorks } from "@/components/HowItWorks";
import {
  BOTTLE_PRICES,
  INK,
  SCENTS,
  blendName,
  blendNotes,
  inkFor,
  mixHex,
  type Scent,
} from "@/lib/colours";
import { isCoarsePointer, isNarrow, prefersReducedMotion, setCurtain } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

const LOADER_KEY = "tincture-loader";

function placeWord(heroWord: HTMLElement) {
  const hero = heroWord.parentElement;
  if (!hero) return;
  heroWord.style.translate = "none";
  gsap.set(heroWord, {
    x: 0,
    y: 0,
    xPercent: 0,
    yPercent: 0,
    scale: 1,
    transformOrigin: "0 0",
  });
  const top = (hero.clientHeight - heroWord.offsetHeight) / 2;
  heroWord.style.top = `${Math.max(0, top)}px`;
}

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
  const [mixA, setMixA] = useState<Scent>(SCENTS[0]);
  const [mixB, setMixB] = useState<Scent>(SCENTS[1]);
  const [mixT, setMixT] = useState(0.5);
  const [cursorOn, setCursorOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bottleSize, setBottleSize] = useState<"50ml" | "100ml">("50ml");
  const menuOpenRef = useRef(false);

  const mixed = mixHex(mixA.hex, mixB.hex, mixT);
  const mixedInk = inkFor(mixed);
  const mixedName = blendName(mixA, mixB, mixT);
  const notes = blendNotes(mixA, mixB);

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
    let cancelled = false;
    const settle = async () => {
      await document.fonts.ready;
      for (let i = 0; i < 90 && !cancelled; i += 1) {
        const word = document.querySelector<HTMLElement>(".hero-word");
        if (word?.dataset.fitted === "1") {
          placeWord(word);
          return;
        }
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    };
    settle();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!showLoader || reduced) return;
    const loader = loaderRef.current;
    if (!loader) return;
    const drop = loader.querySelector(".loader-drop");
    const splash = loader.querySelector(".loader-splash");
    const word = loader.querySelector(".loader-word");
    const wipe = loader.querySelector(".loader-wipe");
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;
    const wordmarkReady = async () => {
      await document.fonts.ready;
      for (let i = 0; i < 90; i += 1) {
        const fitted = document.querySelector<HTMLElement>(".hero-word");
        if (fitted?.dataset.fitted === "1") return;
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    };
    gsap.set(drop, { y: "-42vh", scale: 0.7 });
    wordmarkReady().then(() => {
      if (cancelled) return;
      const fitted = document.querySelector<HTMLElement>(".hero-word");
      if (fitted?.dataset.fitted === "1") placeWord(fitted);
      tl = gsap.timeline({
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
    });
    return () => {
      cancelled = true;
      tl?.kill();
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

      const hero = root.querySelector<HTMLElement>(".hero");
    const heroPhoto = root.querySelector<HTMLElement>(".hero-photo");
    const heroWord = root.querySelector<HTMLElement>(".hero-word");
    const heroCopy = root.querySelector<HTMLElement>(".hero-copy");
    const navLogo = navRef.current?.querySelector<HTMLElement>(".nav-logo");
    let heroDocked = reduced;
    const heroEase = gsap.parseEase("power3.inOut");

    const applyHero = (progress: number) => {
      if (!hero || !heroPhoto || !heroWord || !heroCopy || !navLogo) return;
      const wipe = Math.min(1, progress / 0.7);
      setCurtain(heroPhoto, wipe);

      const travel = gsap.utils.clamp(0, 1, (progress - 0.04) / 0.74);
      const eased = heroEase(travel);
      const start = heroWord.dataset.start?.split(",").map(Number);
      const end = heroWord.dataset.end?.split(",").map(Number);
      if (start && end && start.length === 4 && end.length === 4) {
        const scale = gsap.utils.interpolate(1, end[2] / start[2], eased);
        const x = gsap.utils.interpolate(start[0], end[0], eased) - start[0];
        const y = gsap.utils.interpolate(start[1], end[1], eased) - start[1];
        gsap.set(heroWord, { x, y, scale, transformOrigin: "0 0" });
      }

      const docked = progress > 0.94;
      const copyP = progress >= 0.98 ? gsap.utils.clamp(0, 1, (progress - 0.98) / 0.02) : 0;
      gsap.set(heroCopy, { opacity: copyP, y: (1 - copyP) * 18 });

      const handoff = gsap.utils.clamp(0, 1, (progress - 0.88) / 0.1);
      heroDocked = docked;
      navRef.current?.classList.toggle("is-away", progress < 0.12);
      navRef.current?.classList.toggle("is-shown", progress >= 0.12);
      navLogo.classList.toggle("is-docking", handoff <= 0);
      navLogo.style.opacity = handoff <= 0 ? "" : String(handoff);
      heroWord.style.opacity = String(1 - handoff);
      if (progress < 0.12) navRef.current?.classList.remove("is-hidden");
    };

    const measureHero = () => {
      if (!heroWord || !navLogo) return;
      placeWord(heroWord);
      const start = heroWord.getBoundingClientRect();
      const end = navLogo.getBoundingClientRect();
      heroWord.dataset.start = [start.left, start.top, start.width, start.height].join(",");
      heroWord.dataset.end = [end.left, end.top, end.width, end.height].join(",");
    };

    if (hero && heroPhoto && heroWord && heroCopy && navLogo) {
      if (reduced) {
        hero.classList.add("is-static");
        setCurtain(heroPhoto, 1);
        heroCopy.style.opacity = "1";
        navRef.current?.classList.remove("is-away");
        navRef.current?.classList.add("is-shown");
      } else {
        navRef.current?.classList.add("is-away");
        navRef.current?.classList.remove("is-shown");
        navLogo.classList.add("is-docking");
        heroCopy.style.opacity = "0";
        measureHero();
        applyHero(0);
        ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.1}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            measureHero();
            applyHero(self.progress);
          },
          onUpdate: (self) => applyHero(self.progress),
        });
      }
    }

    const chapterEls = gsap.utils.toArray<HTMLElement>(".chapter");
    const chapters = chaptersRef.current;
    if (chapters && chapterEls.length) {
      if (reduced || touch) {
        chapters.classList.add("is-static");
        chapterEls.forEach((el) => {
          setCurtain(el, 1);
        });
      } else {
        chapterEls.forEach((el, i) => {
          setCurtain(el, i === 0 ? 1 : 0);
          const bottle = el.querySelector<HTMLElement>(".chapter-bottle");
          const name = el.querySelector<HTMLElement>(".chapter-name");
          const copy = el.querySelector<HTMLElement>(".chapter-copy");
          if (i > 0) {
            if (bottle) gsap.set(bottle, { opacity: 0, y: 28 });
            if (name) gsap.set(name, { opacity: 0, y: 28 });
            if (copy) gsap.set(copy, { opacity: 0, y: 22 });
          }
        });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: chapters,
            start: "top top",
            end: () => `+=${window.innerHeight * 1.15 * chapterEls.length}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
          },
        });
        tl.to({}, { duration: 0.28 });
        chapterEls.forEach((el, i) => {
          if (i === 0) return;
          const state = { p: 0 };
          const bottle = el.querySelector<HTMLElement>(".chapter-bottle");
          const name = el.querySelector<HTMLElement>(".chapter-name");
          const copy = el.querySelector<HTMLElement>(".chapter-copy");
          tl.to(state, {
            p: 1,
            duration: 0.72,
            ease: "none",
            onUpdate: () => {
              setCurtain(el, state.p);
              const prev = chapterEls[i - 1];
              if (prev) {
                gsap.set(prev, {
                  scale: 1 - state.p * 0.03,
                  opacity: 1 - state.p * 0.22,
                });
              }
              const reveal = gsap.utils.clamp(0, 1, (state.p - 0.5) / 0.5);
              if (name) gsap.set(name, { opacity: reveal, y: (1 - reveal) * 22 });
              if (copy) gsap.set(copy, { opacity: reveal, y: (1 - reveal) * 18 });
              if (bottle) gsap.set(bottle, { opacity: reveal, y: (1 - reveal) * 24 });
            },
          });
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
      let colour = "#E0562B";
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
      if (nav && !menuOpenRef.current && heroDocked) {
        if (y > lastY + 6 && y > 90) nav.classList.add("is-hidden");
        else if (y < lastY - 6) nav.classList.remove("is-hidden");
      } else if (nav && !heroDocked) {
        nav.classList.remove("is-hidden");
      }
      lastY = y;
    };
    window.addEventListener("scroll", onSection, { passive: true });
    onSection();

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    const images = Array.from(root.querySelectorAll("img"));
    let pending = images.filter((img) => !img.complete).length;
    const onImage = () => {
      pending -= 1;
      if (pending <= 0) refresh();
    };
    images.forEach((img) => {
      if (!img.complete) img.addEventListener("load", onImage, { once: true });
    });
    window.addEventListener("load", refresh);
    requestAnimationFrame(refresh);

    return () => {
      splits.forEach((s) => s.revert());
      ScrollTrigger.getAll().forEach((trigger) => {
        const el = trigger.trigger;
        if (!(el instanceof Element)) return;
        if (
          el.closest(".hero") ||
          el.closest(".chapters") ||
          el.closest(".palette") ||
          el.closest(".finale")
        ) {
          trigger.kill();
        }
      });
      window.removeEventListener("scroll", onSection);
      window.removeEventListener("load", refresh);
      images.forEach((img) => img.removeEventListener("load", onImage));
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
    const xTo = gsap.quickTo(btn, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.45, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      if (dist < 108) {
        xTo(dx * 0.14);
        yTo(dy * 0.14);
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
      <a className="skip" href="#blend">
        Skip to the blend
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
        <a
          className="nav-logo"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("top");
          }}
        >
          Tincture
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#scents" onClick={(e) => { e.preventDefault(); scrollTo("scents"); }}>
            Scents
          </a>
          <a href="#blend" onClick={(e) => { e.preventDefault(); scrollTo("blend"); }}>
            Blend
          </a>
          <a href="#shop" onClick={(e) => { e.preventDefault(); scrollTo("shop"); }}>
            Shop
          </a>
          <a
            className="nav-order"
            href="#discovery"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("discovery");
            }}
          >
            Discovery set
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
            <a href="#scents" onClick={(e) => { e.preventDefault(); scrollTo("scents"); }}>
              Scents
            </a>
            <a href="#blend" onClick={(e) => { e.preventDefault(); scrollTo("blend"); }}>
              Blend
            </a>
            <a href="#shop" onClick={(e) => { e.preventDefault(); scrollTo("shop"); }}>
              Shop
            </a>
            <a
              className="nav-order"
              href="#discovery"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("discovery");
              }}
            >
              Discovery set
            </a>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="hero" data-colour="#101214">
          <div className="hero-photo">
            <HeroPhoto />
          </div>
          <HeroWordmark active />
          <div className="hero-copy">
            <p ref={tagRef} className="hero-tag">
              Colour, poured slowly.
            </p>
            <p ref={clarityRef} className="hero-clarity">
              Small-batch fragrance, steeped for months.
            </p>
            <a
              className="hero-cta"
              href="#discovery"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("discovery");
              }}
            >
              Discovery set
            </a>
          </div>
        </section>

        <section
          id="scents"
          ref={chaptersRef}
          className="chapters"
          aria-label="Scent chapters"
        >
          <div className="chapters-stage">
            {SCENTS.map((scent) => (
              <article
                key={scent.id}
                className="chapter"
                data-colour={scent.hex}
                style={{ background: scent.hex, color: scent.ink }}
              >
                <div className="chapter-main">
                  <h2 className="chapter-name">{scent.name}</h2>
                  <div className="chapter-copy">
                    <p className="chapter-lines">
                      {scent.lineA}
                      <br />
                      {scent.lineB}
                    </p>
                    <div className="chapter-notes">
                      <p>Top — {scent.top}</p>
                      <p>Heart — {scent.heart}</p>
                      <p>Base — {scent.base}</p>
                    </div>
                  </div>
                </div>
                <div className="chapter-bottle">
                  <Image
                    src={scent.image}
                    alt={`${scent.name} eau de parfum`}
                    fill
                    sizes="(min-width: 2200px) 28vw, (max-width: 820px) 70vw, 32vw"
                    placeholder="blur"
                    blurDataURL={scent.blur}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="collection" ref={paletteRef} className="palette" data-colour="#101214">
          <div className="palette-pin">
            <div className="palette-head">
              <h2 className="palette-title">The collection</h2>
              <p className="palette-hint">Drag the strip. Rest on a scent.</p>
            </div>
            <div ref={trackRef} className="palette-track">
              {SCENTS.map((scent) => (
                <button
                  key={scent.id}
                  type="button"
                  className="swatch"
                  style={{ background: scent.hex, color: scent.ink }}
                  onMouseEnter={() => tintPage(scent.hex)}
                  onMouseLeave={() => tintPage(null)}
                  onFocus={() => tintPage(scent.hex)}
                  onBlur={() => tintPage(null)}
                >
                  <span className="swatch-photo">
                    <Image
                      src={scent.image}
                      alt=""
                      fill
                      sizes="(min-width: 2200px) 26rem, (max-width: 820px) 72vw, 28vw"
                      placeholder="blur"
                      blurDataURL={scent.blur}
                    />
                  </span>
                  <span className="swatch-name">{scent.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="blend" className="mix" data-colour={mixed}>
          <div
            ref={mixFieldRef}
            className="mix-field"
            style={{ background: mixed, color: mixedInk }}
          >
            <h2 className="mix-name">{mixedName}</h2>
            <div className="mix-notes">
              <p>Top — {notes.top}</p>
              <p>Heart — {notes.heart}</p>
              <p>Base — {notes.base}</p>
            </div>
            <div className="mix-meta">
              <span>
                {mixA.name} · {mixB.name}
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
              Order this blend
            </a>
          </div>
          <div className="mix-controls">
            <h2 className="mix-title">Blend your own</h2>
            <div className="mix-picks" role="group" aria-label="Choose two scents">
              {SCENTS.map((scent) => {
                const pressed = scent.id === mixA.id || scent.id === mixB.id;
                return (
                  <button
                    key={scent.id}
                    type="button"
                    className="mix-pick"
                    aria-pressed={pressed}
                    onClick={() => {
                      if (scent.id === mixA.id || scent.id === mixB.id) return;
                      setMixA(mixB);
                      setMixB(scent);
                    }}
                  >
                    <span className="mix-dot" style={{ background: scent.hex }} />
                    {scent.name}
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
                aria-label="Blend ratio"
                onChange={(e) => setMixT(Number(e.target.value) / 100)}
              />
              <span>{mixB.name}</span>
            </div>
          </div>
        </section>

        <section id="shop" className="shop" data-colour="#101214">
          <div className="shop-head">
            <h2 className="shop-title">Bottled by hand.</h2>
            <div className="shop-size" role="group" aria-label="Bottle size">
              <button
                type="button"
                aria-pressed={bottleSize === "50ml"}
                onClick={() => setBottleSize("50ml")}
              >
                50ml
              </button>
              <button
                type="button"
                aria-pressed={bottleSize === "100ml"}
                onClick={() => setBottleSize("100ml")}
              >
                100ml
              </button>
            </div>
          </div>
          <div className="bottle-row">
            {SCENTS.map((scent) => (
              <article key={scent.id} className="bottle-card">
                <div className="bottle-photo" style={{ background: scent.hex }}>
                  <Image
                    src={scent.image}
                    alt={`${scent.name} ${bottleSize}`}
                    fill
                    sizes="(min-width: 2200px) 18vw, (max-width: 820px) 46vw, 18vw"
                    placeholder="blur"
                    blurDataURL={scent.blur}
                  />
                </div>
                <h3 className="bottle-name">{scent.name}</h3>
                <p className="bottle-meta">
                  <span>{bottleSize}</span>
                  <span>{BOTTLE_PRICES[bottleSize]}</span>
                </p>
              </article>
            ))}
          </div>
          <div id="discovery" className="discovery">
            <h3 className="discovery-title">Discovery set</h3>
            <p className="discovery-copy">Five scents, 2ml each. ₹1,200.</p>
          </div>
        </section>

        <HowItWorks />

        <section className="finale" data-colour="#E0562B">
          <svg className="brush" viewBox="0 0 1200 420" aria-hidden="true">
            <path
              ref={brushRef}
              d="M40 250 C 180 80, 320 340, 470 190 S 760 60, 900 210 S 1080 340, 1160 160"
            />
          </svg>
          <h2 className="finale-title">Find your scent.</h2>
          <button
            ref={ctaRef}
            type="button"
            className="finale-cta"
            onClick={() => scrollTo("discovery")}
          >
            Order a discovery set
          </button>
        </section>
      </main>

      <footer className="footer">
        <span>Tincture</span>
        <span>Colour, poured slowly.</span>
        <span>A fictional fragrance house.</span>
      </footer>
    </div>
  );
}
