import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getGamathonConfig } from "@/lib/gamathon-config";

export const alt = "Gamathon 4.0 — ACM Student Chapter UET New Campus";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function GamathonOpenGraphImage() {
  const [logoBuf, config] = await Promise.all([
    readFile(path.join(process.cwd(), "public/brand/acm-logo-trimmed.png")),
    getGamathonConfig(),
  ]);
  const logoSrc = `data:image/png;base64,${logoBuf.toString("base64")}`;
  const gameLineup = config.tournaments
    .map((t) => t.shortName)
    .filter(Boolean)
    .join(" · ");
  const dateBadge = (
    config.eventInfo.dateLabel || config.eventInfo.shortDateLabel || "GAMATHON 4.0"
  ).toUpperCase();
  const venueLabel =
    config.eventInfo.venue || "Dept. of Computer Science · UET New Campus";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #4633B1 0%, #24196B 52%, #140C3B 100%)",
          color: "#FFFFFF",
          padding: "54px 68px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Top gradient bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: "linear-gradient(90deg, #FFC2A9 0%, #FF2E88 55%, #7938B9 100%)",
            display: "flex",
          }}
        />

        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <img
            src={logoSrc}
            alt="ACM UET NC"
            width={142}
            height={112}
            style={{ objectFit: "contain" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#FF2E88",
              borderRadius: 999,
              padding: "10px 24px",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              color: "#FFFFFF",
            }}
          >
            {dateBadge}
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#FFC2A9",
            }}
          >
            ACM UET NEW CAMPUS PRESENTS
          </div>
          <div
            style={{
              fontSize: 88,
              fontWeight: 900,
              lineHeight: 0.94,
              letterSpacing: -2,
              textTransform: "uppercase",
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            GAMATHON 4.0
          </div>
          <div
            style={{
              fontSize: 25,
              color: "#E2DCF8",
              maxWidth: 960,
              lineHeight: 1.35,
            }}
          >
            {gameLineup || "Campus-Wide Esports & Gaming Championship"}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: 22,
            fontSize: 22,
            color: "#FFD6B8",
          }}
        >
          <span style={{ fontWeight: 800, color: "#FFFFFF" }}>
            gamathon.acmuetnc.tech
          </span>
          <span>{venueLabel}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
