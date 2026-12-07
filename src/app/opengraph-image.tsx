import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt =
  "ACM Student Chapter — UET New Campus (KSK) · Term 2026–27";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoBuf = await readFile(
    path.join(process.cwd(), "public/brand/acm-logo-trimmed.png")
  );
  const logoSrc = `data:image/png;base64,${logoBuf.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #1b0e2a 0%, #111111 58%, #16101f 100%)",
          color: "#F1F1F1",
          padding: "56px 68px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Top prism accent bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: "linear-gradient(90deg, #ff6b1a 0%, #9a46ff 55%, #1850cd 100%)",
            display: "flex",
          }}
        />

        {/* Header row */}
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
            width={156}
            height={123}
            style={{ objectFit: "contain" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              border: "1px solid rgba(255,107,26,0.55)",
              background: "rgba(255,107,26,0.14)",
              borderRadius: 999,
              padding: "10px 22px",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#FF8A47",
            }}
          >
            TERM 2026–27 · UET NEW CAMPUS
          </div>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 0.96,
              letterSpacing: -2,
              textTransform: "uppercase",
              color: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>COMPUTING</span>
            <span style={{ color: "#FF6B1A" }}>TOGETHER.</span>
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#BDBDBD",
              maxWidth: 880,
              lineHeight: 1.35,
            }}
          >
            ACM Student Chapter at UET Lahore — New Campus (KSK). Gamathon 4.0,
            hackathons, workshops &amp; student wings.
          </div>
        </div>

        {/* Footer row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 24,
            fontSize: 22,
            color: "#A3A3A3",
          }}
        >
          <span style={{ color: "#F1F1F1", fontWeight: 700 }}>
            acmuetnc.tech
          </span>
          <span>@acmuetnewcampus · KSK, Punjab</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
