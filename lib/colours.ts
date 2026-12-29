export type Scent = {
  id: string;
  name: string;
  short: string;
  hex: string;
  ink: string;
  image: string;
  blur: string;
  lineA: string;
  lineB: string;
  top: string;
  heart: string;
  base: string;
};

export const SCENTS: Scent[] = [
  {
    id: "salt-harbour",
    name: "Salt Harbour",
    short: "Salt",
    hex: "#1F5E66",
    ink: "#F3F1EC",
    image: "/images/bottle-harbour.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABgEBAQAAAAAAAAAAAAAAAAAABAYQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAKAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCKAOT7/9k=",
    lineA: "Cold salt on warm skin.",
    lineB: "The harbour, after rain.",
    top: "Sea salt, bergamot",
    heart: "Violet leaf",
    base: "Driftwood, ambergris",
  },
  {
    id: "persimmon-smoke",
    name: "Persimmon Smoke",
    short: "Smoke",
    hex: "#E0562B",
    ink: "#1A100C",
    image: "/images/bottle-persimmon.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAAAwEBAQAAAAAAAAAAAAAAAAAABgcQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAKAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCIAmpL/9k=",
    lineA: "Ripe fruit, then the fire.",
    lineB: "Sweetness with a dark edge.",
    top: "Bitter orange",
    heart: "Persimmon",
    base: "Cade, labdanum",
  },
  {
    id: "violet-ink",
    name: "Violet Ink",
    short: "Violet",
    hex: "#3B2A6B",
    ink: "#F3F1EC",
    image: "/images/bottle-violet.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABwEBAQAAAAAAAAAAAAAAAAAAAgUQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAKAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCbALxv/9k=",
    lineA: "Night, written on the wrist.",
    lineB: "Powder first. Then a quiet stain.",
    top: "Pink pepper",
    heart: "Violet, orris",
    base: "Ink, musk",
  },
  {
    id: "wet-lichen",
    name: "Wet Lichen",
    short: "Lichen",
    hex: "#8A9A5B",
    ink: "#1C2114",
    image: "/images/bottle-lichen.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABAEBAQAAAAAAAAAAAAAAAAAAAgUQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAKAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwC4BDB//9k=",
    lineA: "Stone, still wet.",
    lineB: "Green that stays close.",
    top: "Galbanum",
    heart: "Wet moss",
    base: "Oakmoss, vetiver",
  },
  {
    id: "oxblood",
    name: "Oxblood",
    short: "Oxblood",
    hex: "#5A1A1F",
    ink: "#F6EFEA",
    image: "/images/bottle-oxblood.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABwEBAQAAAAAAAAAAAAAAAAAABAYQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAKAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCWADqB/9k=",
    lineA: "Leather, warmed by skin.",
    lineB: "A scent with a memory.",
    top: "Saffron",
    heart: "Rose absolute",
    base: "Leather, benzoin",
  },
];

export const CHAPTERS = SCENTS;

export const HERO_IMAGE = {
  src: "/images/hero.jpg",
  blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAACgAJAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABwEBAQAAAAAAAAAAAAAAAAAAAAIQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAFAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCSgCn/2Q==",
};

export const INGREDIENTS = {
  botanicals: {
    src: "/images/ingredient-botanicals.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAADwAQAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABwEBAQAAAAAAAAAAAAAAAAAAAQIQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAFAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCQABD/2Q==",
  },
  drop: {
    src: "/images/ingredient-drop.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAADwAQAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABLAAEBAAAAAAAAAAAAAAAAAAAABwEBAAAAAAAAAAAAAAAAAAAAAhABAAAAAAAAAAAAAAAAAAAAABEBAAAAAAAAAAAAAAAAAAAAAP/AABEIAAUACAMBIgACEQADEQD/2gAMAwEAAhEDEQA/AI4AQv/Z",
  },
  pour: {
    src: "/images/ingredient-pour.jpg",
    blur: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAADwAQAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgQEBMQExYWFhYWFhoYGhsbGxoaGhobGxsdHR0iIiIdHR0bGx0dICAiIiUmJSMjIiMmJigoKDAwLi44ODpFRVP/xABMAAEBAAAAAAAAAAAAAAAAAAAABwEBAQAAAAAAAAAAAAAAAAAAAgMQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAFAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCOgCq//9k=",
  },
};

export const INK = "#101214";
export const PAPER = "#F2F1EE";

export const BOTTLE_PRICES = {
  "50ml": "₹4,800",
  "100ml": "₹7,900",
} as const;

export function hexToRgb(hex: string): [number, number, number] {
  const n = hex.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const h = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  return rgbToHex(ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function inkFor(hex: string): string {
  return relativeLuminance(hex) > 0.42 ? "#1A1410" : "#F3F1EC";
}

export function blendName(a: Scent, b: Scent, t: number): string {
  if (t < 0.12) return a.name;
  if (t > 0.88) return b.name;
  return `${a.short} ${b.short}`;
}

function mergeNotes(a: string, b: string): string {
  const parts = [...a.split(", "), ...b.split(", ")];
  return [...new Set(parts)].join(", ");
}

export function blendNotes(a: Scent, b: Scent): { top: string; heart: string; base: string } {
  return {
    top: mergeNotes(a.top, b.top),
    heart: mergeNotes(a.heart, b.heart),
    base: mergeNotes(a.base, b.base),
  };
}

export function rollerClip(progress: number): string {
  const x = progress * 112 - 4;
  const wobble = [
    [0, 0.0],
    [7, 1.6],
    [14, -0.9],
    [22, 1.2],
    [31, -1.4],
    [40, 0.7],
    [49, -1.1],
    [58, 1.5],
    [67, -0.6],
    [76, 1.1],
    [85, -1.3],
    [93, 0.8],
    [100, 0.0],
  ];
  const edge = [...wobble]
    .reverse()
    .map(([y, d]) => `${(x + d).toFixed(2)}% ${y}%`)
    .join(", ");
  return `polygon(0% 0%, 0% 100%, ${edge})`;
}
