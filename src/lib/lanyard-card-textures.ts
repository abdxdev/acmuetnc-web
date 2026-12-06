"use client";

import type { HierarchyPosition, WingId } from "@/data/hierarchy";

export interface OfficerCardTextures {
  frontUrl: string;
  backUrl: string;
}

const CARD_WIDTH = 1024;
const CARD_HEIGHT = 1440;

const CHEVRON_PATH =
  "M230.3 442.314L232.685 439.929H343.896L285.906 497.918C262.864 520.96 262.864 558.285 285.906 581.326L343.896 639.317H232.685L230.3 636.931C176.567 583.198 176.567 496.047 230.3 442.314ZM272.004 400.61H383.214L424.918 358.906C447.96 335.864 485.285 335.864 508.326 358.906L550.03 400.61H661.241L563.931 303.3C510.198 249.567 423.047 249.567 369.314 303.3L272.004 400.61ZM563.931 775.945L661.241 678.635H550.03L508.326 720.339C485.285 743.38 447.96 743.38 424.918 720.339L383.214 678.635H272.004L369.314 775.945C423.047 829.678 510.198 829.678 563.931 775.945Z";

const cardTextureCache = new Map<string, OfficerCardTextures>();
const pendingCardCache = new Map<string, Promise<OfficerCardTextures>>();
let strapUrlPromise: Promise<string> | null = null;

interface ResolvedFonts {
  founders: string;
  neue: string;
  mono: string;
}

function getWingAccent(wing: WingId): string {
  if (wing === "executive") return "#FF6B1A";
  if (wing === "non-tech") return "#9A46FF";
  return "#4C8DFF";
}

function getWingLabel(wing: WingId): string {
  if (wing === "executive") return "EXECUTIVE COUNCIL";
  if (wing === "non-tech") return "NON-TECH WING";
  return "TECH WING";
}

async function resolveLoadedFonts(): Promise<ResolvedFonts> {
  const styles = getComputedStyle(document.documentElement);
  const founders =
    styles.getPropertyValue("--font-founders").trim() ||
    '"Arial Narrow", sans-serif';
  const neue =
    styles.getPropertyValue("--font-neue").trim() || "system-ui, sans-serif";
  const mono =
    styles.getPropertyValue("--font-jetbrains-mono").trim() || "monospace";

  try {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load(`700 48px ${founders}`),
      document.fonts.load(`500 28px ${neue}`),
      document.fonts.load(`600 22px ${mono}`),
    ]);
  } catch {
    // Fallback cleanly if custom font load check fails
  }

  return { founders, neue, mono };
}

function loadPortrait(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawAcmChevron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  monochromeLight = false
) {
  const path = new Path2D(CHEVRON_PATH);
  const scale = size / 562;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-190, -260);
  if (monochromeLight) {
    ctx.fillStyle = "rgba(241, 241, 241, 0.92)";
  } else {
    const grad = ctx.createLinearGradient(580, 260, 260, 820);
    grad.addColorStop(0, "#F95700");
    grad.addColorStop(0.28, "#C45758");
    grad.addColorStop(0.54, "#9A46FF");
    grad.addColorStop(0.78, "#4B50C2");
    grad.addColorStop(1, "#1850CD");
    ctx.fillStyle = grad;
  }
  ctx.fill(path);
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const remaining = [current, ...words.slice(i + 1)].join(" ");
        let truncated = remaining;
        while (
          truncated.length > 3 &&
          ctx.measureText(`${truncated}…`).width > maxWidth
        ) {
          truncated = truncated.slice(0, -1).trimEnd();
        }
        lines.push(truncated === remaining ? truncated : `${truncated}…`);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawCoverTopBiased(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  biasY = 0.08
) {
  const imgRatio = img.width / img.height;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * biasY;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function renderFrontCanvas(
  officer: HierarchyPosition,
  totalPositions: number,
  portrait: HTMLImageElement | null,
  fonts: ResolvedFonts
): string {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const wingColor = getWingAccent(officer.wing);
  const precedenceLabel = `#${String(officer.precedence).padStart(2, "0")} / ${totalPositions}`;
  const serialCode = `ACM26-${String(officer.precedence).padStart(2, "0")}`;

  // Ochi dark card base with subtle plum glow
  ctx.fillStyle = "#12131A";
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const bgGlow = ctx.createRadialGradient(
    CARD_WIDTH * 0.85,
    180,
    40,
    CARD_WIDTH * 0.6,
    560,
    CARD_WIDTH
  );
  bgGlow.addColorStop(0, "rgba(58, 29, 92, 0.72)");
  bgGlow.addColorStop(0.6, "rgba(17, 17, 17, 0.25)");
  bgGlow.addColorStop(1, "rgba(17, 17, 17, 0)");
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Subtle inset perimeter frame leaving top 0..160 clear for lanyard slot punch
  ctx.strokeStyle = "rgba(241, 241, 241, 0.14)";
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, 28, 28, CARD_WIDTH - 56, CARD_HEIGHT - 56, 36);
  ctx.stroke();

  // Top Header Row (y = 172..246) safely below lanyard slot hole
  drawAcmChevron(ctx, 78, 176, 54);

  ctx.fillStyle = "#F1F1F1";
  ctx.font = `700 32px ${fonts.founders}`;
  ctx.textBaseline = "top";
  ctx.fillText("ACM UET-NC", 150, 176);

  ctx.fillStyle = "rgba(241, 241, 241, 0.58)";
  ctx.font = `500 18px ${fonts.mono}`;
  ctx.fillText("STUDENT CHAPTER", 150, 212);

  // Precedence badge pill on right
  ctx.font = `600 22px ${fonts.mono}`;
  const badgeTextWidth = ctx.measureText(precedenceLabel).width;
  const badgeW = badgeTextWidth + 36;
  const badgeX = CARD_WIDTH - 78 - badgeW;
  drawRoundedRectPath(ctx, badgeX, 178, badgeW, 46, 23);
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fill();
  ctx.strokeStyle = wingColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#F1F1F1";
  ctx.fillText(precedenceLabel, badgeX + 18, 189);

  // Wing spectrum accent stripe
  const stripeGrad = ctx.createLinearGradient(78, 0, CARD_WIDTH - 78, 0);
  stripeGrad.addColorStop(0, wingColor);
  stripeGrad.addColorStop(0.65, "#9A46FF");
  stripeGrad.addColorStop(1, "#1850CD");
  ctx.fillStyle = stripeGrad;
  drawRoundedRectPath(ctx, 78, 246, CARD_WIDTH - 156, 5, 3);
  ctx.fill();

  // Portrait Box
  const photoX = 78;
  const photoY = 276;
  const photoW = CARD_WIDTH - 156;
  const photoH = 700;

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 26);
  ctx.clip();

  ctx.fillStyle = "#181B26";
  ctx.fillRect(photoX, photoY, photoW, photoH);

  if (portrait) {
    drawCoverTopBiased(ctx, portrait, photoX, photoY, photoW, photoH, 0.08);
  }

  const photoFade = ctx.createLinearGradient(
    0,
    photoY + photoH - 180,
    0,
    photoY + photoH
  );
  photoFade.addColorStop(0, "rgba(18, 19, 26, 0)");
  photoFade.addColorStop(1, "rgba(18, 19, 26, 0.72)");
  ctx.fillStyle = photoFade;
  ctx.fillRect(photoX, photoY + photoH - 180, photoW, 180);
  ctx.restore();

  ctx.strokeStyle = "rgba(241, 241, 241, 0.22)";
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 26);
  ctx.stroke();

  // Bottom-left tier pill floating inside portrait
  const tierLabel = `TIER ${officer.rank} · ${officer.tier.toUpperCase()}`;
  ctx.font = `600 20px ${fonts.mono}`;
  const tierW = ctx.measureText(tierLabel).width + 32;
  drawRoundedRectPath(ctx, photoX + 24, photoY + photoH - 64, tierW, 40, 20);
  ctx.fillStyle = "rgba(17, 17, 17, 0.84)";
  ctx.fill();
  ctx.strokeStyle = "rgba(241, 241, 241, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#FF6B1A";
  ctx.beginPath();
  ctx.arc(photoX + 44, photoY + photoH - 44, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#F1F1F1";
  ctx.fillText(tierLabel, photoX + 58, photoY + photoH - 54);

  // Officer Name (Monumental Uppercase Founders Grotesk)
  const upperName = officer.name.toUpperCase();
  let nameSize = 86;
  ctx.font = `700 ${nameSize}px ${fonts.founders}`;
  while (
    nameSize > 58 &&
    ctx.measureText(upperName).width > CARD_WIDTH - 160
  ) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px ${fonts.founders}`;
  }
  const nameLines = wrapTextLines(ctx, upperName, CARD_WIDTH - 160, 2);
  let textCursorY = 1008;
  ctx.fillStyle = "#F1F1F1";
  for (const line of nameLines) {
    ctx.fillText(line, 78, textCursorY);
    textCursorY += nameSize * 0.88;
  }

  // Officer Role Title
  textCursorY += 12;
  ctx.fillStyle = wingColor;
  ctx.font = `600 32px ${fonts.neue}`;
  const titleLines = wrapTextLines(ctx, officer.title, CARD_WIDTH - 160, 2);
  for (const line of titleLines) {
    ctx.fillText(line, 78, textCursorY);
    textCursorY += 38;
  }

  // Wing / Department Line
  textCursorY += 10;
  ctx.fillStyle = "rgba(241, 241, 241, 0.72)";
  ctx.font = `500 22px ${fonts.mono}`;
  const deptText = officer.department
    ? `${getWingLabel(officer.wing)} · ${officer.department.toUpperCase()}`
    : getWingLabel(officer.wing);
  const deptLines = wrapTextLines(ctx, deptText, CARD_WIDTH - 160, 1);
  ctx.fillText(deptLines[0] ?? getWingLabel(officer.wing), 78, textCursorY);

  // Footer Hairline & Flip Prompt
  ctx.strokeStyle = "rgba(241, 241, 241, 0.2)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(78, 1322);
  ctx.lineTo(CARD_WIDTH - 78, 1322);
  ctx.stroke();

  ctx.fillStyle = "rgba(241, 241, 241, 0.72)";
  ctx.font = `500 20px ${fonts.mono}`;
  ctx.fillText("UET NEW CAMPUS · TERM 2026–27", 78, 1352);

  ctx.fillStyle = "#FF6B1A";
  ctx.textAlign = "right";
  ctx.fillText(`CLICK TO FLIP ↻ · ${serialCode}`, CARD_WIDTH - 78, 1352);
  ctx.textAlign = "left";

  return canvas.toDataURL("image/png");
}

function renderBackCanvas(
  officer: HierarchyPosition,
  chainLabels: string[],
  directReportLabels: string[],
  totalPositions: number,
  fonts: ResolvedFonts
): string {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const wingColor = getWingAccent(officer.wing);

  // Prism Plum back face
  const bg = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bg.addColorStop(0, "#1B0E2A");
  bg.addColorStop(1, "#0F0818");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  ctx.strokeStyle = "rgba(241, 241, 241, 0.18)";
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, 28, 28, CARD_WIDTH - 56, CARD_HEIGHT - 56, 36);
  ctx.stroke();

  // Header below lanyard cutout
  drawAcmChevron(ctx, 78, 174, 50, true);
  ctx.fillStyle = "#FF6B1A";
  ctx.textBaseline = "top";
  ctx.font = `600 21px ${fonts.mono}`;
  ctx.fillText("OFFICIAL CHAPTER CREDENTIAL", 146, 178);

  ctx.fillStyle = "rgba(241, 241, 241, 0.72)";
  ctx.font = `500 19px ${fonts.mono}`;
  ctx.fillText("TERM 2026–27 · UET NEW CAMPUS (KSK)", 146, 208);

  // Officer heading block
  ctx.fillStyle = "#F1F1F1";
  ctx.font = `700 58px ${fonts.founders}`;
  const nameLines = wrapTextLines(
    ctx,
    officer.name.toUpperCase(),
    CARD_WIDTH - 156,
    2
  );
  let cursorY = 262;
  for (const line of nameLines) {
    ctx.fillText(line, 78, cursorY);
    cursorY += 54;
  }

  ctx.fillStyle = "#FF6B1A";
  ctx.font = `600 26px ${fonts.neue}`;
  const titleLines = wrapTextLines(ctx, officer.title, CARD_WIDTH - 156, 1);
  ctx.fillText(titleLines[0] ?? officer.title, 78, cursorY + 4);
  cursorY += 40;

  ctx.fillStyle = "rgba(241, 241, 241, 0.68)";
  ctx.font = `500 19px ${fonts.mono}`;
  const deptTag = officer.department
    ? `${getWingLabel(officer.wing)} · ${officer.department.toUpperCase()}`
    : getWingLabel(officer.wing);
  ctx.fillText(deptTag, 78, cursorY + 4);
  cursorY += 38;

  ctx.strokeStyle = "rgba(241, 241, 241, 0.2)";
  ctx.beginPath();
  ctx.moveTo(78, cursorY);
  ctx.lineTo(CARD_WIDTH - 78, cursorY);
  ctx.stroke();

  // Mandate Summary
  cursorY += 22;
  ctx.fillStyle = "rgba(241, 241, 241, 0.6)";
  ctx.font = `600 19px ${fonts.mono}`;
  ctx.fillText("MANDATE & PORTFOLIO", 78, cursorY);
  cursorY += 32;

  ctx.fillStyle = "rgba(241, 241, 241, 0.92)";
  ctx.font = `400 24px ${fonts.neue}`;
  const descLines = wrapTextLines(
    ctx,
    officer.description,
    CARD_WIDTH - 156,
    3
  );
  for (const line of descLines) {
    ctx.fillText(line, 78, cursorY);
    cursorY += 32;
  }

  // Key Responsibilities
  cursorY += 18;
  ctx.fillStyle = "rgba(241, 241, 241, 0.6)";
  ctx.font = `600 19px ${fonts.mono}`;
  ctx.fillText("KEY RESPONSIBILITIES", 78, cursorY);
  cursorY += 32;

  const hasDirectReports = directReportLabels.length > 0;
  const dutiesCeilingY = hasDirectReports ? 992 : 1126;
  const maxDuties = hasDirectReports ? 3 : 4;

  for (const duty of officer.duties.slice(0, maxDuties)) {
    if (cursorY > dutiesCeilingY) break;
    ctx.fillStyle = wingColor;
    ctx.beginPath();
    ctx.arc(88, cursorY + 13, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(241, 241, 241, 0.88)";
    ctx.font = `400 22px ${fonts.neue}`;
    const dutyLines = wrapTextLines(ctx, duty, CARD_WIDTH - 196, 2);
    for (const dLine of dutyLines) {
      if (cursorY > dutiesCeilingY + 26) break;
      ctx.fillText(dLine, 114, cursorY);
      cursorY += 28;
    }
    cursorY += 10;
  }

  // Direct Reports strip when officer leads seats
  if (hasDirectReports) {
    const repBoxY = 1020;
    drawRoundedRectPath(ctx, 78, repBoxY, CARD_WIDTH - 156, 122, 20);
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(241, 241, 241, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#FF6B1A";
    ctx.font = `600 18px ${fonts.mono}`;
    ctx.fillText(
      `DIRECT REPORTS (${directReportLabels.length})`,
      104,
      repBoxY + 18
    );

    ctx.fillStyle = "rgba(241, 241, 241, 0.9)";
    ctx.font = `400 21px ${fonts.neue}`;
    const repLines = wrapTextLines(
      ctx,
      directReportLabels.join("  ·  "),
      CARD_WIDTH - 208,
      2
    );
    let ry = repBoxY + 48;
    for (const line of repLines) {
      ctx.fillText(line, 104, ry);
      ry += 28;
    }
  }

  // Chain of command card strip
  const chainBoxY = 1164;
  drawRoundedRectPath(ctx, 78, chainBoxY, CARD_WIDTH - 156, 122, 20);
  ctx.fillStyle = "rgba(17, 17, 17, 0.48)";
  ctx.fill();
  ctx.strokeStyle = "rgba(241, 241, 241, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#FF6B1A";
  ctx.font = `600 18px ${fonts.mono}`;
  ctx.fillText(
    `CHAIN OF COMMAND · TIER ${officer.rank} · #${officer.precedence}/${totalPositions}`,
    104,
    chainBoxY + 20
  );

  ctx.fillStyle = "#F1F1F1";
  ctx.font = `500 23px ${fonts.neue}`;
  const chainText = chainLabels.join("  →  ");
  const chainLines = wrapTextLines(ctx, chainText, CARD_WIDTH - 208, 2);
  let cy = chainBoxY + 52;
  for (const line of chainLines) {
    ctx.fillText(line, 104, cy);
    cy += 28;
  }

  // Footer Handle & Minimal Barcode Bars
  let barX = 78;
  const barWidths = [6, 3, 10, 4, 8, 3, 5, 11, 4, 7, 3, 9, 5, 4, 8, 3, 6];
  ctx.fillStyle = "rgba(241, 241, 241, 0.72)";
  for (const w of barWidths) {
    ctx.fillRect(barX, 1326, w, 42);
    barX += w + 5;
  }

  ctx.textAlign = "right";
  if (officer.contact.phone && officer.contact.email) {
    ctx.fillStyle = "#FF6B1A";
    ctx.font = `600 20px ${fonts.mono}`;
    ctx.fillText(officer.contact.phone, CARD_WIDTH - 78, 1318);
    ctx.fillStyle = "rgba(241, 241, 241, 0.85)";
    ctx.font = `500 18px ${fonts.mono}`;
    ctx.fillText(officer.contact.email, CARD_WIDTH - 78, 1346);
  } else if (officer.contact.phone) {
    ctx.fillStyle = "#FF6B1A";
    ctx.font = `600 22px ${fonts.mono}`;
    ctx.fillText(officer.contact.phone, CARD_WIDTH - 78, 1320);
    ctx.fillStyle = "rgba(241, 241, 241, 0.72)";
    ctx.font = `500 18px ${fonts.mono}`;
    ctx.fillText("@acmuetnewcampus", CARD_WIDTH - 78, 1348);
  } else if (officer.contact.email) {
    ctx.fillStyle = "rgba(241, 241, 241, 0.9)";
    ctx.font = `600 19px ${fonts.mono}`;
    ctx.fillText(officer.contact.email, CARD_WIDTH - 78, 1320);
    ctx.fillStyle = "rgba(241, 241, 241, 0.68)";
    ctx.font = `500 18px ${fonts.mono}`;
    ctx.fillText("@acmuetnewcampus", CARD_WIDTH - 78, 1348);
  } else {
    ctx.fillStyle = "rgba(241, 241, 241, 0.85)";
    ctx.font = `600 22px ${fonts.mono}`;
    ctx.fillText("@acmuetnewcampus", CARD_WIDTH - 78, 1336);
  }
  ctx.textAlign = "left";

  return canvas.toDataURL("image/png");
}

export async function generateOfficerLanyardTextures(
  officer: HierarchyPosition,
  chainLabels: string[],
  directReportLabels: string[],
  totalPositions: number
): Promise<OfficerCardTextures> {
  const existing = cardTextureCache.get(officer.id);
  if (existing) return existing;

  const pending = pendingCardCache.get(officer.id);
  if (pending) return pending;

  const promise = (async () => {
    const [fonts, portrait] = await Promise.all([
      resolveLoadedFonts(),
      loadPortrait(officer.picture),
    ]);

    const frontUrl = renderFrontCanvas(
      officer,
      totalPositions,
      portrait,
      fonts
    );
    const backUrl = renderBackCanvas(
      officer,
      chainLabels,
      directReportLabels,
      totalPositions,
      fonts
    );

    const result = { frontUrl, backUrl };
    cardTextureCache.set(officer.id, result);
    pendingCardCache.delete(officer.id);
    return result;
  })();

  pendingCardCache.set(officer.id, promise);
  return promise;
}

export async function generateAcmStrapTexture(): Promise<string> {
  if (strapUrlPromise) return strapUrlPromise;

  strapUrlPromise = (async () => {
    const fonts = await resolveLoadedFonts();
    const width = 768;
    const height = 128;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    ctx.fillStyle = "#1B0E2A";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(241, 241, 241, 0.22)";
    for (let x = 0; x < width; x += 24) {
      ctx.fillRect(x, 12, 14, 3);
      ctx.fillRect(x, height - 15, 14, 3);
    }

    ctx.textBaseline = "middle";
    ctx.font = `700 44px ${fonts.founders}`;
    ctx.fillStyle = "#F1F1F1";
    ctx.fillText("ACM UET-NC", 48, height / 2 + 2);

    ctx.fillStyle = "#FF6B1A";
    ctx.beginPath();
    ctx.arc(330, height / 2, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `600 28px ${fonts.mono}`;
    ctx.fillStyle = "rgba(241, 241, 241, 0.9)";
    ctx.fillText("TERM 2026–27", 366, height / 2 + 1);

    ctx.fillStyle = "#FF6B1A";
    ctx.beginPath();
    ctx.arc(690, height / 2, 7, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL("image/png");
  })();

  return strapUrlPromise;
}
