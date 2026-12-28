export type Swatch = {
  id: string;
  name: string;
  hex: string;
  ink: string;
  paper: string;
  lineA: string;
  lineB: string;
};

export const CHAPTERS: Swatch[] = [
  {
    id: "harbour-teal",
    name: "Harbour Teal",
    hex: "#0C5C5A",
    ink: "#F3F1EC",
    paper: "#0C5C5A",
    lineA: "A tide held still.",
    lineB: "Cool enough to think in.",
  },
  {
    id: "persimmon",
    name: "Persimmon",
    hex: "#E25A2A",
    ink: "#1A100C",
    paper: "#E25A2A",
    lineA: "Late fruit, warm wall.",
    lineB: "The hour before the lamps.",
  },
  {
    id: "ink-violet",
    name: "Ink Violet",
    hex: "#2C1B4A",
    ink: "#F3F1EC",
    paper: "#2C1B4A",
    lineA: "Night, written down.",
    lineB: "Quiet, and slightly royal.",
  },
  {
    id: "lichen",
    name: "Lichen",
    hex: "#C5CBA8",
    ink: "#1C2114",
    paper: "#C5CBA8",
    lineA: "Stone after rain.",
    lineB: "Green that learned patience.",
  },
  {
    id: "oxblood",
    name: "Oxblood",
    hex: "#5C1520",
    ink: "#F6EFEA",
    paper: "#5C1520",
    lineA: "Old leather, last light.",
    lineB: "Colour with a memory.",
  },
];

export const PALETTE: Swatch[] = [
  ...CHAPTERS,
  {
    id: "celadon",
    name: "Celadon",
    hex: "#7BA89A",
    ink: "#10201C",
    paper: "#7BA89A",
    lineA: "",
    lineB: "",
  },
  {
    id: "night-fig",
    name: "Night Fig",
    hex: "#3A2438",
    ink: "#F3F1EC",
    paper: "#3A2438",
    lineA: "",
    lineB: "",
  },
  {
    id: "river-clay",
    name: "River Clay",
    hex: "#A65A42",
    ink: "#F6EFEA",
    paper: "#A65A42",
    lineA: "",
    lineB: "",
  },
  {
    id: "verdigris",
    name: "Verdigris",
    hex: "#2F6F62",
    ink: "#F3F1EC",
    paper: "#2F6F62",
    lineA: "",
    lineB: "",
  },
  {
    id: "sloe",
    name: "Sloe",
    hex: "#241C2C",
    ink: "#F3F1EC",
    paper: "#241C2C",
    lineA: "",
    lineB: "",
  },
  {
    id: "bone",
    name: "Bone",
    hex: "#E4DDD0",
    ink: "#1A1814",
    paper: "#E4DDD0",
    lineA: "",
    lineB: "",
  },
  {
    id: "ember",
    name: "Ember",
    hex: "#B83A28",
    ink: "#F6EFEA",
    paper: "#B83A28",
    lineA: "",
    lineB: "",
  },
];

export const INK = "#101214";
export const PAPER = "#F2F1EE";

export const TIN_PRICES = {
  "1L": "₹1,850",
  "2.5L": "₹3,950",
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

const MIX_NAMES: { t: number; name: string }[] = [
  { t: 0.12, name: "Harbour Teal" },
  { t: 0.28, name: "Tide Persimmon" },
  { t: 0.42, name: "Copper Harbour" },
  { t: 0.58, name: "Fired Clay" },
  { t: 0.74, name: "Warm Quay" },
  { t: 0.88, name: "Kiln Light" },
  { t: 1.01, name: "Persimmon" },
];

export function mixName(a: Swatch, b: Swatch, t: number): string {
  if (a.id === "harbour-teal" && b.id === "persimmon") {
    return MIX_NAMES.find((n) => t < n.t)?.name ?? b.name;
  }
  if (t < 0.08) return a.name;
  if (t > 0.92) return b.name;
  if (t < 0.35) return `${a.name}, leaning`;
  if (t > 0.65) return `${b.name}, leaning`;
  return `${a.name} with ${b.name}`;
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
