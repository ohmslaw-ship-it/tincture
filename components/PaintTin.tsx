import type { Swatch } from "@/lib/colours";

type Props = {
  swatch: Swatch;
  size: "1L" | "2.5L";
  price: string;
};

const BATCH: Record<string, string> = {
  "harbour-teal": "014",
  persimmon: "027",
  "ink-violet": "041",
  lichen: "058",
  oxblood: "063",
};

export function PaintTin({ swatch, size, price }: Props) {
  const id = swatch.id;
  const batch = BATCH[id] ?? "001";
  const nameSize = swatch.name.length > 12 ? 22 : 26;

  return (
    <article className="tin">
      <div className="tin-figure">
      <svg className="tin-svg" viewBox="0 0 420 320" role="img" aria-label={`${swatch.name} paint tin`}>
        <defs>
          <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2E3236" />
            <stop offset="14%" stopColor="#8A9096" />
            <stop offset="30%" stopColor="#F4F6F7" />
            <stop offset="44%" stopColor="#C2C6CA" />
            <stop offset="64%" stopColor="#6E747A" />
            <stop offset="86%" stopColor="#3C4044" />
            <stop offset="100%" stopColor="#23262A" />
          </linearGradient>
          <linearGradient id={`${id}-lid`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9CDD0" />
            <stop offset="42%" stopColor="#F7F8F8" />
            <stop offset="100%" stopColor="#7E848A" />
          </linearGradient>
          <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E4E4E0" />
            <stop offset="28%" stopColor="#F4F4F1" />
            <stop offset="70%" stopColor="#F7F7F4" />
            <stop offset="100%" stopColor="#D9D9D4" />
          </linearGradient>
          <filter id={`${id}-ground`} x="-40%" y="-80%" width="180%" height="260%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <filter id={`${id}-contact`} x="-30%" y="-80%" width="160%" height="260%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
          <clipPath id={`${id}-face`}>
            <path d="M70 112 L70 246 A140 30 0 0 0 350 246 L350 112 A140 30 0 0 1 70 112 Z" />
          </clipPath>
          <clipPath id={`${id}-label`}>
            <path d="M112 138 C166 126 254 126 308 138 L314 226 C254 240 166 240 106 226 Z" />
          </clipPath>
        </defs>

        <ellipse
          cx="210"
          cy="292"
          rx="118"
          ry="12"
          fill="#000"
          opacity="0.38"
          filter={`url(#${id}-ground)`}
        />
        <ellipse
          cx="210"
          cy="286"
          rx="86"
          ry="6"
          fill="#000"
          opacity="0.28"
          filter={`url(#${id}-contact)`}
        />

        <g className="tin-can">
          <ellipse cx="210" cy="252" rx="140" ry="30" fill="#1E2124" />
          <path
            d="M70 112 L70 246 A140 30 0 0 0 350 246 L350 112 A140 30 0 0 1 70 112 Z"
            fill={`url(#${id}-steel)`}
          />
          <path
            d="M92 246 A118 22 0 0 0 328 246"
            fill="none"
            stroke="#F2F3F4"
            strokeWidth="1.1"
            opacity="0.45"
          />

          <g clipPath={`url(#${id}-label)`}>
            <path
              d="M112 138 C166 126 254 126 308 138 L314 226 C254 240 166 240 106 226 Z"
              fill={`url(#${id}-paper)`}
            />
            <path
              d="M108 198 C166 190 254 190 312 198 L314 226 C254 240 166 240 106 226 Z"
              fill={swatch.hex}
            />
            <g className="tin-sheen">
              <rect x="168" y="132" width="18" height="108" fill="#fff" opacity="0.34" />
            </g>
          </g>
          <g clipPath={`url(#${id}-label)`} className="tin-type">
            <text className="tin-word" x="210" y="156" textAnchor="middle">
              TINCTURE
            </text>
            <text className="tin-label-name" x="210" y="178" textAnchor="middle" fontSize={nameSize}>
              {swatch.name}
            </text>
            <text className="tin-batch" x="210" y="192" textAnchor="middle">
              {`No. ${batch}`}
            </text>
          </g>

          <rect
            x="156"
            y="118"
            width="14"
            height="128"
            fill="#fff"
            opacity="0.22"
            clipPath={`url(#${id}-face)`}
          />

          <ellipse cx="210" cy="112" rx="140" ry="32" fill="#4A4E52" />
          <ellipse cx="210" cy="108" rx="132" ry="28" fill={`url(#${id}-lid)`} />
          <ellipse
            cx="210"
            cy="106"
            rx="114"
            ry="20"
            fill="none"
            stroke="#1A1C1E"
            strokeWidth="1.35"
            opacity="0.5"
          />
          <ellipse
            cx="210"
            cy="105"
            rx="108"
            ry="17"
            fill="none"
            stroke="#F7F8F8"
            strokeWidth="0.9"
            opacity="0.75"
          />
          <path
            d="M86 122 A132 26 0 0 0 334 122"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.35"
            opacity="0.5"
          />

          <g className="tin-slosh">
            <path
              d="M262 100c10 2.4 20 1.6 30-2.2"
              fill="none"
              stroke={swatch.hex}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M286 114c1.4 8 .2 14-1.6 18-.8 2.6 1.6 4 .2 6.2-1.8 2.8-4.2-.8-3.4-3.8 1-5 2-9.6 2.6-16.2.2-1.6 1.6-2.4 2.2-4.2z"
              fill={swatch.hex}
            />
          </g>
        </g>
      </svg>
      </div>

      <div className="tin-copy">
        <h3 className="tin-name">{swatch.name}</h3>
        <p className="tin-meta">
          <span>{size}</span>
          <span>{price}</span>
        </p>
      </div>
    </article>
  );
}
