"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { MARK_PATH, WORDMARK_PATHS } from "./acm-logo-data";

/* ---------- Geometry, all in the logo's own coordinates ---------- */
const X = 39.32; // module: the height of one break in the mark
const CX = 466.62; // centre of the diamond
const CY = 539.62;
const D = 2.5 * X * Math.SQRT2; // diamond centre to corner-circle centre
const CORNERS = {
  top: [CX, CY - D],
  left: [CX - D, CY],
  bottom: [CX, CY + D],
} as const;
const R_IN = 1.5 * X;
const R_OUT = 3.5 * X;
const BREAKS = [400.61, 439.93, 639.32, 678.64];
const GRID = Array.from({ length: 29 }, (_, i) => (i - 14) * X);
const EDGES = [-6 * X, -4 * X, 4 * X, 6 * X]; // straight edges of the mark

type RuleKey = "breaks" | "stroke" | "corners" | "name";

const RULES: { key: RuleKey; name: string; value: string; text: string }[] = [
  { key: "breaks", name: "Break", value: "x", text: "The height of each opening. The mark’s other measures are multiples of it." },
  { key: "stroke", name: "Stroke", value: "2x", text: "Straight edges fall on a grid of x squares, turned 45°." },
  { key: "corners", name: "Corners", value: "1.5x, 3.5x", text: "Inner and outer curves are circles that share one centre." },
  { key: "name", name: "Name", value: "One width", text: "ACM starts level with the left segment. The chapter line sits on its base." },
];

/** Animation delay, in seconds */
const at = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

type Props = {
  theme?: "light" | "dark";
  /** Draw the construction in when it scrolls into view */
  animate?: boolean;
  className?: string;
};

export default function LogoConstruction({ theme = "light", animate = true, className = "" }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const stage = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);
  const [pinned, setPinned] = useState<RuleKey | null>(null);
  const [hovered, setHovered] = useState<RuleKey | null>(null);
  const active = hovered ?? pinned;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure
      className={`acmc ${className}`}
      data-theme={theme}
      data-animate={animate}
      data-seen={seen}
      data-active={active ?? undefined}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="acmc-body">
        <svg
          ref={stage}
          className="acmc-stage"
          viewBox="90 189.62 900 700"
          role="img"
          aria-label="ACM Student Chapter UET NC logo shown with its construction guides"
        >
          <defs>
            <linearGradient id={`${id}mark`} gradientUnits="userSpaceOnUse" x1="590" y1="305" x2="450" y2="785">
              <stop offset="0%" stopColor="#F95700" />
              <stop offset="32%" stopColor="#C45758" />
              <stop offset="56%" stopColor="#9A46FF" />
              <stop offset="80%" stopColor="#4B50C2" />
              <stop offset="100%" stopColor="#1850CD" />
            </linearGradient>
            <radialGradient id={`${id}glow`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(540 ${CY}) scale(450 350)`}>
              <stop offset="0.5" stopColor="#fff" />
              <stop offset="1" stopColor="#000" />
            </radialGradient>
            <mask id={`${id}fade`} maskUnits="userSpaceOnUse" x="90" y="189" width="900" height="701">
              <rect x="90" y="189" width="900" height="701" fill={`url(#${id}glow)`} />
            </mask>
          </defs>

          {/* Behind the mark: grid, edges, breaks */}
          <g mask={`url(#${id}fade)`}>
            <g className="layer l-grid">
              <g className="a-fade" style={at(0)} transform={`rotate(45 ${CX} ${CY})`}>
                {GRID.map((o) => (
                  <path key={o} d={`M${CX + o} ${CY - 14 * X}v${28 * X}M${CX - 14 * X} ${CY + o}h${28 * X}`} />
                ))}
              </g>
            </g>

            <g className="layer l-edges">
              <g transform={`rotate(45 ${CX} ${CY})`}>
                {EDGES.map((o, i) => (
                  <g key={o}>
                    <line className="a-draw" style={at(0.25 + i * 0.08)} pathLength={1} x1={CX + o} y1={CY - 16 * X} x2={CX + o} y2={CY + 16 * X} />
                    <line className="a-draw" style={at(0.35 + i * 0.08)} pathLength={1} x1={CX - 16 * X} y1={CY + o} x2={CX + 16 * X} y2={CY + o} />
                  </g>
                ))}
              </g>
            </g>

            <g className="layer l-breaks">
              <g className="a-fade" style={at(0.6)}>
                <rect className="band" x="90" y={BREAKS[0]} width="900" height={X} />
                <rect className="band" x="90" y={BREAKS[2]} width="900" height={X} />
              </g>
              {BREAKS.map((y, i) => (
                <line key={y} className="a-draw" style={at(0.6 + i * 0.08)} pathLength={1} x1="90" y1={y} x2="990" y2={y} />
              ))}
            </g>
          </g>

          {/* The mark */}
          <g className="mark">
            <g className="a-fade" style={at(1.55)}>
              <path d={MARK_PATH} fill={`url(#${id}mark)`} />
            </g>
          </g>

          {/* Corner circles and the square that joins their centres */}
          <g className="layer l-corners">
            <path
              className="core a-fade"
              style={at(0.9)}
              d={`M${CX} ${CY - D}L${CX + D} ${CY}L${CX} ${CY + D}L${CX - D} ${CY}Z`}
            />
            {Object.entries(CORNERS).map(([corner, [x, y]], i) => (
              <g key={corner}>
                <circle className="a-draw" style={at(0.95 + i * 0.15)} pathLength={1} cx={x} cy={y} r={R_OUT} />
                <circle className="a-draw" style={at(1.05 + i * 0.15)} pathLength={1} cx={x} cy={y} r={R_IN} />
                <circle className="dot a-fade" style={at(0.9)} cx={x} cy={y} r="4" />
              </g>
            ))}
          </g>

          <g className="layer l-name">
            <g className="a-fade" style={at(1.9)}>
              <path d="M232.7 439.93H915M232.7 639.32H915M390.7 415V664M890 415V664" />
            </g>
          </g>

          <g className="wordmark">
            <g className="a-fade" style={at(1.9)}>
              {WORDMARK_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
          </g>

          {/* Measurements */}
          <g className="dims">
            <g className="a-fade" style={at(2.2)}>
              <g className="dim d-breaks">
                <path d={`M162 ${BREAKS[0]}V${BREAKS[1]}M153 ${BREAKS[0]}h18M153 ${BREAKS[1]}h18`} />
                <text x="142" y={BREAKS[0] + X / 2} textAnchor="end">x</text>
              </g>
              <g className="dim d-stroke">
                <path d="M529 379.58L584.61 323.97M522.6 373.2l12.8 12.8M578.2 317.6l12.8 12.8" />
                <text x="598" y="312">2x</text>
              </g>
              <g className="dim d-corners">
                <path d="M327.61 539.62L285.91 497.92M327.61 539.62L230.3 636.93" />
                <text x="312" y="500">1.5x</text>
                <text x="222" y="656" textAnchor="end">3.5x</text>
              </g>
            </g>
          </g>
        </svg>

        <figcaption className="acmc-rules">
          {RULES.map((rule) => (
            <button
              key={rule.key}
              type="button"
              aria-pressed={pinned === rule.key}
              data-on={active === rule.key}
              onClick={() => setPinned((p) => (p === rule.key ? null : rule.key))}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(rule.key)}
              onPointerLeave={() => setHovered(null)}
            >
              <span className="head">
                <span className="name">{rule.name}</span>
                <span className="value">{rule.value}</span>
              </span>
              <span className="text">{rule.text}</span>
            </button>
          ))}
        </figcaption>
      </div>
    </figure>
  );
}

const CSS = `
.acmc {
  --bg: #f1f1f1; --ink: #111111; --muted: #4b4b4b; --guide: #111111; --hi: #d94e00;
  --line: rgba(17, 17, 17, .22); --grid-a: .11;
  container-type: inline-size; margin: 0; width: 100%; background: var(--bg); color: var(--ink);
}
.acmc[data-theme="dark"] {
  --bg: #111111; --ink: #f1f1f1; --muted: #a3a3a3; --guide: #f1f1f1; --hi: #ff6b1a;
  --line: rgba(241, 241, 241, .22); --grid-a: .12;
}
.acmc-body { display: grid; grid-template-columns: minmax(260px, 34%) minmax(0, 1fr); align-items: stretch; }
.acmc-stage { --hair: 1.1px; --label: 22px; display: block; width: 100%; height: auto; max-height: 84vh; align-self: center; order: 2; }

.acmc .layer { fill: none; stroke: var(--guide); stroke-width: var(--hair); transition: opacity .35s, stroke .35s; }
.acmc .l-grid { opacity: var(--grid-a); }
.acmc .l-edges, .acmc .l-breaks { opacity: .38; }
.acmc .l-corners { opacity: .6; }
.acmc .l-name { opacity: 0; }
.acmc .l-grid { stroke-width: calc(var(--hair) * .75); }
.acmc .core { stroke-dasharray: 5 6; }
.acmc .dot { fill: var(--guide); stroke: none; }
.acmc .band { fill: var(--guide); stroke: none; opacity: .14; }
.acmc .mark { transition: opacity .35s; }
.acmc .wordmark { fill: var(--ink); }
.acmc .dim { transition: opacity .35s; }
.acmc .dim path { fill: none; stroke: var(--ink); stroke-width: var(--hair); }
.acmc .dim text {
  fill: var(--ink); font-size: var(--label); font-weight: 500; dominant-baseline: central;
  paint-order: stroke; stroke: var(--bg); stroke-width: 6px; stroke-linejoin: round;
}

/* One rule selected: fade the mark back and light up that part of the construction */
.acmc[data-active] .mark { opacity: .24; }
.acmc[data-active] .layer { opacity: .1; }
.acmc[data-active] .dim { opacity: .12; }
.acmc[data-active] .l-grid { opacity: .06; }
.acmc[data-active] .l-name { opacity: 0; }
.acmc[data-active="breaks"] .l-breaks,
.acmc[data-active="stroke"] .l-edges,
.acmc[data-active="corners"] .l-corners,
.acmc[data-active="name"] .l-name { opacity: 1; stroke: var(--hi); }
.acmc[data-active="stroke"] .l-grid { opacity: .38; }
.acmc[data-active="breaks"] .band { fill: var(--hi); }
.acmc[data-active="corners"] .dot { fill: var(--hi); }
.acmc[data-active="name"] .mark { opacity: .45; }
.acmc[data-active="breaks"] .d-breaks,
.acmc[data-active="stroke"] .d-stroke,
.acmc[data-active="corners"] .d-corners { opacity: 1; }

.acmc-rules { display: flex; flex-direction: column; justify-content: center; padding: 24px 0; }
.acmc-rules button {
  display: flex; flex-direction: column; gap: 8px; padding: 22px 0; text-align: left; cursor: pointer;
  font: inherit; color: inherit; background: none; border: 0; border-top: 1px solid var(--line); border-radius: 0;
  transition: border-color .25s;
}
.acmc-rules button:last-child { border-bottom: 1px solid var(--line); }
.acmc-rules button[data-on="true"] { border-top-color: var(--hi); }
.acmc-rules button:focus-visible { outline: 2px solid var(--hi); outline-offset: 4px; }
.acmc-rules .head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; }
.acmc-rules .name { font-family: var(--font-founders), "Arial Narrow", sans-serif; text-transform: uppercase; font-weight: 600; font-size: 40px; line-height: .9; }
.acmc-rules .value { font-size: 18px; font-variant-numeric: tabular-nums; color: var(--muted); }
.acmc-rules button[data-on="true"] .name, .acmc-rules button[data-on="true"] .value { color: var(--hi); }
.acmc-rules .text { font-size: 15px; line-height: 1.45; color: var(--muted); max-width: 36ch; }

@container (max-width: 860px) {
  .acmc-body { grid-template-columns: minmax(0, 1fr); }
  .acmc-stage { --hair: 1.6px; --label: 29px; order: 0; }
  .acmc-rules .name { font-size: 30px; }
}
@container (max-width: 440px) {
  .acmc-stage { --hair: 2px; --label: 36px; }
}

/* Draw-in. Skipped without JavaScript or when the visitor prefers less motion. */
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  .acmc[data-animate="true"] .a-fade { opacity: 0; }
  .acmc[data-animate="true"] .a-draw { stroke-dasharray: 1; stroke-dashoffset: 1; }
  .acmc[data-animate="true"][data-seen="true"] .a-fade { animation: acmc-fade .7s ease var(--d) forwards; }
  .acmc[data-animate="true"][data-seen="true"] .a-draw { animation: acmc-draw 1.1s cubic-bezier(.6, 0, .2, 1) var(--d) forwards; }
}
@media (prefers-reduced-motion: reduce) {
  .acmc * { transition: none !important; }
}
@keyframes acmc-fade { to { opacity: 1; } }
@keyframes acmc-draw { to { stroke-dashoffset: 0; } }
`;
