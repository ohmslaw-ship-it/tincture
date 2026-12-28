# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js App Router with TypeScript, as specified in the brief. GSAP (ScrollTrigger, SplitText), Lenis, next/font. Optional Motion for small UI springs.

## Users

Primary: design directors, hiring managers, and peers reviewing Om's UI/UX portfolio. They arrive to judge visual and motion craft on a single landing page.

Secondary: the fictional brand's visitor, who should feel the paint colours and want to "find their colour."

## Product Purpose

A showcase landing page for the fictional premium paint brand **Tincture**. Success is a jaw-dropping, editorial colour-and-type experience that demonstrates animation, scroll choreography, and restraint. Landing page only; no other routes.

## Positioning

The page is colour. There are no photographs, no 3D, and no stock imagery. Drama comes from full-bleed colour fields, giant editorial type, and scroll transitions that feel like paint being rolled, poured, and mixed.

## Operating Context

Viewed as a portfolio piece on desktop (including a 2560×1440 display), tablet, and mobile. Smooth scroll and pinned sequences on pointer devices; simplified pinned behaviour on touch. Repeat visits in the same session skip the loader.

## Capabilities and Constraints

- One route: the landing page.
- Loader at most 1.6s; skip on repeat session visits.
- Hero wordmark filled with moving colour; SplitText headline; pointer lean inside the letters.
- Four to five full-viewport colour chapters with paint-roller wipes.
- Draggable palette strip with inertia, hover lift, and page tint.
- Interactive two-colour mix with live name and HEX.
- Finale CTA with brush-stroke reveal and magnetic button.
- Custom cursor allowed if it carries section colour; hidden on touch.
- `prefers-reduced-motion` gets a graceful static version.
- No photos, 3D, grain, glowing blobs, or cream-and-orange template palette.
- Inferred from the written brief; no separate interview was held because the request specified product, stack, sections, and taste in full and asked to build in one go.

## Brand Commitments

- Name: Tincture
- Tagline idea: "Colour, poured slowly."
- Voice: editorial, slow, precise, sensory. Not SaaS, not hype.
- Fictional brand; no real customers, prices, or stock claims.

## Evidence on Hand

No real product photography, reviews, or retail data. Colour names, HEX values, and poetic copy are authored for the showcase and should read as brand fiction, not as verified commercial facts.

## Product Principles

1. Colour and type carry the entire experience.
2. Motion should feel like paint: rolled, poured, mixed — never generic fade-ins.
3. Few elements on screen; breathing room between moments.
4. Craft must hold at 1440, 2560-wide, tablet, and mobile.
5. Accessibility and reduced motion are part of the craft, not an afterthought.

## Accessibility & Inclusion

Respect `prefers-reduced-motion`. Maintain readable contrast on every colour field. Keyboard access for the mix control and CTA. Custom cursor must not replace the real pointer for essential tasks.
