"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { HeroPhoto } from "@/components/HeroPhoto";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { HeroWordmark } from "@/components/HeroWordmark";
import { HowItWorks } from "@/components/HowItWorks";
import { Collection } from "@/components/Collection";
import { Blend } from "@/components/Blend";
import { Shop } from "@/components/Shop";
import { Discovery } from "@/components/Discovery";
import { Finale } from "@/components/Finale";
import { SCENTS, accentOnInk, inkFor, mixHex } from "@/lib/colours";
import { isCoarsePointer, isNarrow, prefersReducedMotion, setCurtain } from "@/lib/motion";

const CHAPTER_INK = "#0c0c0c";

function focusIndexAt(
  u: number,
  ranges: { start: number; end: number; rise: number }[],
  storyEnd: number,
): number {
  if (u < ranges[0].start) return -0.35;
  const last = ranges.length - 1;
  for (let i = 0; i < ranges.length; i += 1) {
    const range = ranges[i];
    const nextStart = i < last ? ranges[i + 1].start : storyEnd;
    if (u < range.start) continue;
    if (u < range.end) {
      const prev = i === 0 ? -0.35 : i - 1;
      const t = (u - range.start) / range.rise;
      return gsap.utils.interpolate(prev, i, t);
    }
    if (u < nextStart) return i;
  }
  return last;
}

gsap.registerPlugin(ScrollTrigger, SplitText);

const LOADER_KEY = "tincture-loader";

function placeWord(heroWord: HTMLElement) {
  const hero = heroWord.parentElement;
  if (!hero) return;
  const top = Math.max(0, (hero.clientHeight - heroWord.offsetHeight) / 2);
  const topKey = String(top);
  const hKey = String(hero.clientHeight);
  if (heroWord.dataset.placedTop === topKey && heroWord.dataset.placedHeroH === hKey) {
    heroWord.dataset.placed = "1";
    return;
  }
  heroWord.style.translate = "none";
  gsap.set(heroWord, {
    x: 0,
    y: 0,
    xPercent: 0,
    yPercent: 0,
    scale: 1,
    transformOrigin: "0 0",
  });
  heroWord.style.top = `${top}px`;
  heroWord.dataset.placedTop = topKey;
  heroWord.dataset.placedHeroH = hKey;
  heroWord.dataset.placed = "1";
}

export function Landing() {
  const rootRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const clarityRef = useRef<HTMLParagraphElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const chaptersRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [touch, setTouch] = useState(false);
  const [cursorOn, setCursorOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);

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

      const story = root.querySelector<HTMLElement>(".story");
    const hero = root.querySelector<HTMLElement>(".hero");
    const heroPhoto = root.querySelector<HTMLElement>(".hero-photo");
    const heroWord = root.querySelector<HTMLElement>(".hero-word");
    const heroCopy = root.querySelector<HTMLElement>(".hero-copy");
    const navLogo = navRef.current?.querySelector<HTMLElement>(".nav-logo");
    let heroDocked = reduced;
    const heroEase = gsap.parseEase("power3.inOut");

    const applyHero = (progress: number) => {
      if (!hero || !heroPhoto || !heroWord || !heroCopy || !navLogo) return;
      const wipe = Math.min(1, progress / 0.38);
      setCurtain(heroPhoto, wipe);

      const travel = gsap.utils.clamp(0, 1, (progress - 0.2) / 0.32);
      const eased = heroEase(travel);
      const start = heroWord.dataset.start?.split(",").map(Number);
      const end = heroWord.dataset.end?.split(",").map(Number);
      if (start && end && start.length === 4 && end.length === 4) {
        const scale = gsap.utils.interpolate(1, end[2] / start[2], eased);
        const x = gsap.utils.interpolate(start[0], end[0], eased) - start[0];
        const y = gsap.utils.interpolate(start[1], end[1], eased) - start[1];
        gsap.set(heroWord, { x, y, scale, transformOrigin: "0 0" });
      }

      const handoff = gsap.utils.clamp(0, 1, (progress - 0.48) / 0.1);
      const docked = handoff >= 1;
      const copyP = docked ? gsap.utils.clamp(0, 1, (progress - 0.58) / 0.12) : 0;
      gsap.set(heroCopy, { opacity: copyP, y: (1 - copyP) * 18 });

      heroDocked = docked;
      navRef.current?.classList.toggle("is-away", progress < 0.12);
      navRef.current?.classList.toggle("is-shown", progress >= 0.12);
      navLogo.classList.toggle("is-docking", handoff <= 0);
      navLogo.style.opacity = handoff <= 0 ? "" : String(handoff);
      if (heroWord.dataset.placed === "1") {
        heroWord.style.opacity = String(1 - handoff);
      }
      if (progress < 0.12) navRef.current?.classList.remove("is-hidden");
    };

    const measureHero = () => {
      if (!heroWord || !navLogo) return;
      if (heroWord.dataset.fitted === "1") placeWord(heroWord);
      const start = heroWord.getBoundingClientRect();
      const end = navLogo.getBoundingClientRect();
      heroWord.dataset.start = [start.left, start.top, start.width, start.height].join(",");
      heroWord.dataset.end = [end.left, end.top, end.width, end.height].join(",");
    };

    const chapters = chaptersRef.current;
    const staticStory = reduced || touch;
    const chapterTrack = chapters?.querySelector<HTMLElement>(".chapter-track");
    const chapterGlow = chapters?.querySelector<HTMLElement>(".chapter-glow");
    const chapterShots = gsap.utils.toArray<HTMLElement>(".chapter-bottle-shot");
    const chapterTexts = gsap.utils.toArray<HTMLElement>(".chapter-text-panel");
    const focusAnchor = chapters?.querySelector<HTMLElement>(".chapter-focus-anchor");
    let trackCenters: number[] = [];
    let focusCenterX = 0;

    const measureChapters = () => {
      if (!chapterTrack || !focusAnchor || !chapterShots.length) return;
      gsap.set(chapterTrack, { x: 0 });
      const focusRect = focusAnchor.getBoundingClientRect();
      focusCenterX = focusRect.left + focusRect.width / 2;
      trackCenters = chapterShots.map((shot) => {
        const r = shot.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    if (hero && heroPhoto && heroWord && heroCopy && navLogo && story && chapters) {
      if (staticStory) {
        story.classList.add("is-static");
        hero.classList.add("is-static");
        chapters.classList.add("is-static");
        setCurtain(heroPhoto, 1);
        heroCopy.style.opacity = "1";
        navRef.current?.classList.remove("is-away");
        navRef.current?.classList.add("is-shown");
        heroDocked = true;
      } else {
        navRef.current?.classList.add("is-away");
        navRef.current?.classList.remove("is-shown");
        navLogo.classList.add("is-docking");
        heroCopy.style.opacity = "0";
        measureHero();
        applyHero(0);
        gsap.set(hero, { autoAlpha: 1 });
        gsap.set(chapters, { autoAlpha: 0 });
        if (chapterTrack) gsap.set(chapterTrack, { x: "15vw" });
        measureChapters();

        const HERO_UNITS = 1.45;
        const HERO_HOLD = 0.4;
        const FIRST_RISE = 1.05;
        const RISE = 0.9;
        const HOLD = 0.5;
        const scentCount = SCENTS.length;
        const ranges = Array.from({ length: scentCount }, (_, i) => {
          const rise = i === 0 ? FIRST_RISE : RISE;
          const start =
            HERO_UNITS +
            HERO_HOLD +
            (i === 0 ? 0 : FIRST_RISE + HOLD + (i - 1) * (RISE + HOLD));
          return { start, end: start + rise, rise };
        });
        const STORY_UNITS = ranges[ranges.length - 1].end + HOLD;
        story.dataset.story = JSON.stringify({
          units: STORY_UNITS,
          heroHide: ranges[0].end,
          chapters: ranges.map((range, i) => ({
            show: range.start,
            hide: i === ranges.length - 1 ? STORY_UNITS : ranges[i + 1].end,
          })),
        });

        const paintStory = (progress: number) => {
          const u = gsap.utils.clamp(0, 1, progress) * STORY_UNITS;
          applyHero(gsap.utils.clamp(0, 1, u / HERO_UNITS));
          gsap.set(hero, { autoAlpha: u < ranges[0].end ? 1 : 0 });

          const chaptersOn = u >= ranges[0].start;
          gsap.set(chapters, { autoAlpha: chaptersOn ? 1 : 0 });
          if (!chaptersOn || !chapterTrack || !trackCenters.length) return;

          const focus = focusIndexAt(u, ranges, STORY_UNITS);
          const base = Math.floor(focus);
          const frac = focus - base;
          const i0 = Math.max(0, Math.min(scentCount - 1, base));
          const i1 = Math.min(scentCount - 1, base + 1);
          let trackX: number;
          if (focus < 0) {
            const entryT = gsap.utils.clamp(0, 1, (u - ranges[0].start) / ranges[0].rise);
            const arrivalX = focusCenterX - trackCenters[0];
            const offX = arrivalX + window.innerWidth * 0.22;
            trackX = gsap.utils.interpolate(offX, arrivalX, entryT);
          } else if (base >= scentCount - 1) {
            trackX = focusCenterX - trackCenters[scentCount - 1];
          } else {
            const x0 = focusCenterX - trackCenters[i0];
            const x1 = focusCenterX - trackCenters[i1];
            trackX = gsap.utils.interpolate(x0, x1, frac);
          }
          gsap.set(chapterTrack, { x: trackX });

          chapterShots.forEach((shot, i) => {
            const dist = Math.abs(i - focus);
            const t = gsap.utils.clamp(0, 1, dist);
            gsap.set(shot, {
              scale: gsap.utils.interpolate(1, 0.84, t),
              opacity: gsap.utils.interpolate(1, 0.45, t),
              filter: `blur(${gsap.utils.interpolate(0, 6, t)}px)`,
            });
          });

          chapterTexts.forEach((panel, i) => {
            const dist = Math.abs(i - focus);
            const show = gsap.utils.clamp(0, 1, 1 - dist);
            gsap.set(panel, {
              opacity: show,
              y: (1 - show) * 20,
              pointerEvents: show > 0.5 ? "auto" : "none",
            });
          });

          if (chapterGlow) {
            const glowHex =
              focus < 0
                ? SCENTS[0].hex
                : mixHex(SCENTS[i0].hex, SCENTS[i1].hex, base >= scentCount - 1 ? 0 : frac);
            chapterGlow.style.background = `radial-gradient(50vmax 50vmax at 72% 50%, ${glowHex}2e, transparent 70%)`;
          }
        };

        const driver = { p: 0 };
        let tl: gsap.core.Timeline;
        tl = gsap.timeline({
          scrollTrigger: {
            id: "story",
            trigger: story,
            start: "top top",
            end: () => `+=${window.innerHeight * STORY_UNITS}`,
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            onRefresh: () => {
              measureHero();
              measureChapters();
              paintStory(tl.progress());
            },
          },
          onUpdate: () => paintStory(tl.progress()),
        });
        tl.to(driver, { p: 1, duration: 1, ease: "none" });
        paintStory(0);
      }
    }

    const colourAt = (y: number) => {
      const fields = gsap.utils.toArray<HTMLElement>("[data-colour]");
      let colour = "#E0562B";
      fields.forEach((el) => {
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || Number(style.opacity) === 0) return;
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) colour = el.dataset.colour || colour;
      });
      return colour;
    };

    const onSection = () => {
      const colour = colourAt(window.innerHeight * 0.45);
      const navColour = colourAt(28);
      document.documentElement.style.setProperty("--cursor", colour);
      document.documentElement.style.setProperty("--nav-ink", inkFor(navColour));

      const nav = navRef.current;
      if (nav && heroDocked) nav.classList.add("is-bar");
      else nav?.classList.remove("is-bar");
    };
    window.addEventListener("scroll", onSection, { passive: true });
    onSection();

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refresh, 180);
    };
    let booted = false;
    const boot = () => {
      if (booted) return;
      booted = true;
      refresh();
    };
    const bootWhenReady = () => {
      document.fonts.ready.then(() => {
        if (document.readyState === "complete") boot();
        else window.addEventListener("load", boot, { once: true });
      });
    };
    bootWhenReady();
    window.addEventListener("resize", onResize);

    return () => {
      splits.forEach((s) => s.revert());
      ScrollTrigger.getAll().forEach((trigger) => {
        const el = trigger.trigger;
        if (!(el instanceof Element)) return;
        if (el.closest(".story") || el.closest(".finale") || el.closest(".how") || el.closest(".discovery") || el.closest(".collection")) {
          trigger.kill();
        }
      });
      window.removeEventListener("scroll", onSection);
      window.removeEventListener("load", boot);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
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
        <div className="story">
        <section className="hero" data-colour="#101214" data-story-layer="hero">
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
          data-colour={CHAPTER_INK}
          aria-label="Scent chapters"
        >
          <div className="chapters-stage" data-story-layer="chapter">
            <div className="chapter-glow" aria-hidden="true" />
            <div className="chapter-focus-anchor" aria-hidden="true" />
            <div className="chapter-text-col">
              {SCENTS.map((scent) => {
                const accent = accentOnInk(scent.hex, scent.id);
                return (
                  <article
                    key={scent.id}
                    className="chapter-text-panel"
                    style={{ "--chapter-accent": accent } as CSSProperties}
                  >
                    <h2 className="chapter-name">{scent.name}</h2>
                    <div className="chapter-rule" aria-hidden="true" />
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
                  </article>
                );
              })}
            </div>
            <div className="chapter-visual">
              <div className="chapter-track">
                {SCENTS.map((scent) => (
                  <div key={scent.id} className="chapter-bottle-shot">
                    <Image
                      src={scent.image}
                      alt={`${scent.name} eau de parfum`}
                      width={2000}
                      height={2500}
                      quality={90}
                      sizes="(min-width: 821px) 30vw, 100vw"
                      placeholder="blur"
                      blurDataURL={scent.blur}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="chapter-stack">
            {SCENTS.map((scent) => {
              const accent = accentOnInk(scent.hex, scent.id);
              return (
                <article
                  key={scent.id}
                  className="chapter-stack-item"
                  data-colour={CHAPTER_INK}
                  style={{ "--chapter-accent": accent } as CSSProperties}
                >
                  <div className="chapter-stack-photo">
                    <Image
                      src={scent.image}
                      alt={`${scent.name} eau de parfum`}
                      width={2000}
                      height={2500}
                      quality={90}
                      sizes="100vw"
                      placeholder="blur"
                      blurDataURL={scent.blur}
                    />
                  </div>
                  <div className="chapter-stack-text">
                    <h2 className="chapter-name">{scent.name}</h2>
                    <div className="chapter-rule" aria-hidden="true" />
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
                </article>
              );
            })}
          </div>
        </section>
        </div>

        <Collection />

        <Blend onOrder={() => scrollTo("shop")} />

        <Shop />

        <HowItWorks />

        <Discovery onOrder={() => scrollTo("discovery")} />

        <Finale onOrder={() => scrollTo("discovery")} />

      </main>

      <footer className="footer">
        <span>Tincture</span>
        <span>Colour, poured slowly.</span>
        <span>A fictional fragrance house.</span>
      </footer>
    </div>
  );
}
