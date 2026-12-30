export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function isNarrow(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 820px)").matches;
}

export function setCurtain(el: HTMLElement, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const position = `0% ${((1 - p) * 100).toFixed(2)}%`;
  el.style.maskPosition = position;
  el.style.setProperty("-webkit-mask-position", position);
}
