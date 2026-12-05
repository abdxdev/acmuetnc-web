import { useId } from "react";
import type { AcmLogoVariant } from "@/components/acm-logo";
import { MARK_PATH, WORDMARK_PATHS } from "./acm-logo-data";

/* Every number here is read from the vector paths. No file canvas, padding or raster. */
export const ARTWORK = { x: 190, y: 263, width: 700, markWidth: 471.24, height: 553.25 };

/** Clearspace unit: the width of the letter A (first wordmark path) */
export const A_WIDTH = 152.45;
const A_CENTRE = { x: 466.93, y: 507.79 };

type Props = {
  variant?: AcmLogoVariant;
  markOnly?: boolean;
  /** "tight" crops to the artwork, "clearspace" leaves one A on every side */
  frame?: "tight" | "clearspace";
  showGuides?: boolean;
  guideColor?: string;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel: string;
};

export function LogoArtwork({
  variant = "color-light-text",
  markOnly = false,
  frame = "clearspace",
  showGuides = false,
  guideColor = "#FF6B1A",
  className,
  style,
  ariaLabel,
}: Props) {
  const gradientId = useId();
  const ink = variant === "color-light-text" || variant === "mono-white" ? "#F1F1F1" : "#111111";
  const isMono = variant === "mono-white" || variant === "mono-dark";

  const { x, y, height } = ARTWORK;
  const width = markOnly ? ARTWORK.markWidth : ARTWORK.width;
  const pad = frame === "clearspace" ? A_WIDTH : 0;
  const edge = frame === "clearspace" ? 3 : 0;

  const zone = {
    x: x - A_WIDTH,
    y: y - A_WIDTH,
    width: width + 2 * A_WIDTH,
    height: height + 2 * A_WIDTH,
  };
  const spacers = [
    [x + width / 2, y - A_WIDTH / 2],
    [x + width / 2, y + height + A_WIDTH / 2],
    [x - A_WIDTH / 2, y + height / 2],
    [x + width + A_WIDTH / 2, y + height / 2],
  ];
  const dimY = y - A_WIDTH / 2;

  return (
    <svg
      viewBox={`${x - pad - edge} ${y - pad - edge} ${width + 2 * (pad + edge)} ${height + 2 * (pad + edge)}`}
      role="img"
      aria-label={ariaLabel}
      className={className}
      style={style}
    >
      {!isMono && (
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="590" y1="305" x2="450" y2="785">
            <stop offset="0%" stopColor="#F95700" />
            <stop offset="32%" stopColor="#C45758" />
            <stop offset="56%" stopColor="#9A46FF" />
            <stop offset="80%" stopColor="#4B50C2" />
            <stop offset="100%" stopColor="#1850CD" />
          </linearGradient>
        </defs>
      )}

      {showGuides && (
        <g>
          <path
            fillRule="evenodd"
            fill={guideColor}
            fillOpacity={0.09}
            d={`M${zone.x} ${zone.y}h${zone.width}v${zone.height}h${-zone.width}ZM${x} ${y}v${height}h${width}v${-height}Z`}
          />
          <rect {...zone} fill="none" stroke={guideColor} strokeWidth={2.5} strokeDasharray="12 10" />
          <rect x={x} y={y} width={width} height={height} fill="none" stroke={guideColor} strokeWidth={1.5} strokeOpacity={0.7} />
          {spacers.map(([cx, cy]) => (
            <path
              key={`${cx}-${cy}`}
              d={WORDMARK_PATHS[0]}
              transform={`translate(${cx - A_CENTRE.x} ${cy - A_CENTRE.y})`}
              fill={guideColor}
              fillOpacity={0.4}
            />
          ))}
          <path d={`M${zone.x} ${dimY}H${x}M${zone.x} ${dimY - 14}v28M${x} ${dimY - 14}v28`} stroke={guideColor} strokeWidth={2.5} fill="none" />
          <text x={zone.x + A_WIDTH / 2} y={dimY - 24} textAnchor="middle" fill={guideColor} fontSize={40} fontWeight={600}>
            1A
          </text>
        </g>
      )}

      <path d={MARK_PATH} fill={isMono ? ink : `url(#${gradientId})`} />
      {!markOnly && WORDMARK_PATHS.map((d) => <path key={d} d={d} fill={ink} />)}
    </svg>
  );
}
