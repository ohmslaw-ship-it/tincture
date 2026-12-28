"use client";

import type { Swatch } from "@/lib/colours";

type Props = {
  swatch: Swatch;
  size: "1L" | "2.5L";
  price: string;
};

export function PaintTin({ swatch, size, price }: Props) {
  const lid = swatch.hex;
  const body = "#E7E2D8";
  const rim = "#CFC8BB";

  return (
    <article className="tin">
      <svg className="tin-svg" viewBox="0 0 180 250" aria-hidden="true">
        <g className="tin-body">
          <ellipse cx="90" cy="198" rx="56" ry="15" fill={rim} />
          <path
            d="M34 58v140c0 12 25 22 56 22s56-10 56-22V58"
            fill={body}
          />
          <rect x="34" y="96" width="112" height="68" fill={lid} />
          <ellipse cx="90" cy="58" rx="56" ry="16" fill={rim} />
          <ellipse cx="90" cy="54" rx="50" ry="13" fill={lid} />
          <g className="tin-wave">
            <path
              d="M46 54c10-6 18 6 28 0s18 6 28 0 18 6 28 0"
              fill="none"
              stroke={swatch.ink}
              strokeWidth="1.6"
              opacity="0.45"
            />
          </g>
          <ellipse
            cx="90"
            cy="54"
            rx="50"
            ry="13"
            fill="none"
            stroke="#B7B0A4"
            strokeWidth="1"
          />
        </g>
      </svg>
      <h3 className="tin-name">{swatch.name}</h3>
      <p className="tin-meta">
        <span>{size}</span>
        <span>{price}</span>
      </p>
    </article>
  );
}
