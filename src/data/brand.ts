export type BrandAssetGroup = "color" | "mono" | "master";

export interface BrandAsset {
  id: string;
  title: string;
  filename: string;
  src: string;
  group: BrandAssetGroup;
  previewSurface: "dark" | "light";
  transparent: boolean;
  format: "PNG" | "SVG";
  dimensions: string;
  sizeLabel: string;
  usage: string;
  fullBleedPreview?: boolean;
}

export interface BrandColorSwatch {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  role: string;
  usage: string;
  darkTextOnSwatch?: boolean;
}

export interface BrandTypeSpecimen {
  id: "founders" | "neue" | "mono";
  name: string;
  role: string;
  fontClass: string;
  weights: string;
  tracking: string;
  lineHeight: string;
  defaultSample: string;
  uppercase?: boolean;
  alphabet: string;
  usage: string;
}

export const BRAND_ARCHIVE_DOWNLOAD = {
  filename: "acm-nc-new-logo.zip",
  href: "/brand/acm-nc-new-logo.zip",
  sizeLabel: "1.5 MB",
  fileCount: 10,
};

export const PRISM_GRADIENT_CSS =
  "linear-gradient(135deg, #F95700 0%, #C45758 32%, #9A46FF 56%, #4B50C2 80%, #1850CD 100%)";

export const PRISM_STOPS = [
  { offset: "0%", hex: "#F95700", label: "Prism Apex" },
  { offset: "32%", hex: "#C45758", label: "Warm Bridge" },
  { offset: "56%", hex: "#9A46FF", label: "Spectral Violet" },
  { offset: "80%", hex: "#4B50C2", label: "Indigo Shift" },
  { offset: "100%", hex: "#1850CD", label: "Chapter Cobalt" },
] as const;

export const BRAND_ASSETS: BrandAsset[] = [
  {
    id: "color-transparent-white",
    title: "Color Logo · White Wordmark",
    filename: "color-transparent-bg-white-text.png",
    src: "/brand/color-transparent-bg-white-text.png",
    group: "color",
    previewSurface: "dark",
    transparent: true,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "41 KB",
    usage: "Dark websites, event posters, and stage LED backdrops.",
  },
  {
    id: "color-transparent-black",
    title: "Color Logo · Black Wordmark",
    filename: "color-transparent-bg-black-text.png",
    src: "/brand/color-transparent-bg-black-text.png",
    group: "color",
    previewSurface: "light",
    transparent: true,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "40 KB",
    usage: "Light documents, certificates, and white apparel prints.",
  },
  {
    id: "color-black-bg",
    title: "Color Plate · Black Ground",
    filename: "color-black-bg-white-text.png",
    src: "/brand/color-black-bg-white-text.png",
    group: "color",
    previewSurface: "dark",
    transparent: false,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "43 KB",
    usage: "Ready-to-post dark square lockup for chapter announcements.",
  },
  {
    id: "color-white-bg",
    title: "Color Plate · White Ground",
    filename: "color-white-bg-black-text.png",
    src: "/brand/color-white-bg-black-text.png",
    group: "color",
    previewSurface: "light",
    transparent: false,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "42 KB",
    usage: "Official letterheads, sponsorship decks, and print forms.",
  },
  {
    id: "bw-transparent-white",
    title: "Monochrome · White Mark",
    filename: "bw-transparent-bg-white-text.png",
    src: "/brand/bw-transparent-bg-white-text.png",
    group: "mono",
    previewSurface: "dark",
    transparent: true,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "21 KB",
    usage: "Single-ink merch prints and watermarks on event photography.",
  },
  {
    id: "bw-transparent-black",
    title: "Monochrome · Black Mark",
    filename: "bw-transparent-bg-black-text.png",
    src: "/brand/bw-transparent-bg-black-text.png",
    group: "mono",
    previewSurface: "light",
    transparent: true,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "20 KB",
    usage: "Embossing, monochrome stamps, and grayscale university notices.",
  },
  {
    id: "bw-black-bg",
    title: "Monochrome Plate · Black Ground",
    filename: "bw-black-bg-white-text.png",
    src: "/brand/bw-black-bg-white-text.png",
    group: "mono",
    previewSurface: "dark",
    transparent: false,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "23 KB",
    usage: "High-contrast monochrome badges and printed participant passes.",
  },
  {
    id: "bw-white-bg",
    title: "Monochrome Plate · White Ground",
    filename: "bw-white-bg-black-text.png",
    src: "/brand/bw-white-bg-black-text.png",
    group: "mono",
    previewSurface: "light",
    transparent: false,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "23 KB",
    usage: "Formal university correspondence and monochrome print layouts.",
  },
  {
    id: "vector-svg",
    title: "Master Vector Emblem",
    filename: "vector.svg",
    src: "/brand/vector.svg",
    group: "master",
    previewSurface: "light",
    transparent: false,
    format: "SVG",
    dimensions: "Infinite Vector",
    sizeLabel: "78 KB",
    usage: "Stage banners, standees, laser-cut trophies, and Figma files.",
  },
  {
    id: "social-media-plate",
    title: "Social Media Avatar Plate",
    filename: "social-media.png",
    src: "/brand/social-media.png",
    group: "master",
    previewSurface: "dark",
    transparent: false,
    format: "PNG",
    dimensions: "1080×1080",
    sizeLabel: "1.2 MB",
    usage: "Textured dark halftone profile plate for Instagram & LinkedIn.",
    fullBleedPreview: true,
  },
];

export const BRAND_COLORS: BrandColorSwatch[] = [
  {
    id: "signal-orange",
    name: "ACM Signal Orange",
    hex: "#FF6B1A",
    rgb: "255, 107, 26",
    cmyk: "0, 58, 90, 0",
    role: "Manifesto & Action Accent",
    usage: "Signature brand bands, primary buttons, and active navigation states.",
    darkTextOnSwatch: true,
  },
  {
    id: "deep-prism-cobalt",
    name: "Deep Prism Cobalt",
    hex: "#13205C",
    rgb: "19, 32, 92",
    cmyk: "79, 65, 0, 64",
    role: "Marquee & Crest Surface",
    usage: "Architectural marquee bands, crest display plates, and archive cards.",
  },
  {
    id: "prism-apex",
    name: "Prism Apex Orange",
    hex: "#F95700",
    rgb: "249, 87, 0",
    cmyk: "0, 65, 100, 2",
    role: "Chevron Upper Stop · Executive",
    usage: "Warm top stroke of the official ACM UET-NC optical chevron gradient.",
    darkTextOnSwatch: true,
  },
  {
    id: "spectral-violet",
    name: "Spectral Violet",
    hex: "#9A46FF",
    rgb: "154, 70, 255",
    cmyk: "40, 73, 0, 0",
    role: "Chevron Mid Stop · Creative",
    usage: "Center refractive bend of the chevron mark and media highlights.",
  },
  {
    id: "chapter-cobalt",
    name: "Chapter Cobalt",
    hex: "#1850CD",
    rgb: "24, 80, 205",
    cmyk: "88, 61, 0, 20",
    role: "Chevron Base Stop · Tech Wing",
    usage: "Cool lower stroke of the chevron mark and engineering badges.",
  },
  {
    id: "obsidian-canvas",
    name: "Obsidian Canvas",
    hex: "#111111",
    rgb: "17, 17, 17",
    cmyk: "0, 0, 0, 93",
    role: "Primary Dark Ground",
    usage: "Default editorial background paired with crisp Alabaster typography.",
  },
  {
    id: "alabaster-ink",
    name: "Alabaster Ink",
    hex: "#F1F1F1",
    rgb: "241, 241, 241",
    cmyk: "0, 0, 0, 5",
    role: "Primary Ink & Light Surface",
    usage: "High-contrast headline ink on dark surfaces and clean print plates.",
    darkTextOnSwatch: true,
  },
];

export const BRAND_TYPE_SPECIMENS: BrandTypeSpecimen[] = [
  {
    id: "founders",
    name: "Founders Grotesk",
    role: "Monumental Display & Wordmarks",
    fontClass: "font-founders",
    weights: "Semibold 600 · Bold 700",
    tracking: "-0.02em to -0.025em",
    lineHeight: "0.75 – 0.85",
    defaultSample: "ACM UET NEW CAMPUS",
    uppercase: true,
    alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789",
    usage:
      "Set exclusively in uppercase for hero statements, event titles, marquees, and posters.",
  },
  {
    id: "neue",
    name: "Neue Montreal",
    role: "Editorial, UI & Body Copy",
    fontClass: "font-neue",
    weights: "Regular 400 · Medium 500 · Semibold 600",
    tracking: "-0.01em to 0em",
    lineHeight: "1.40 – 1.55",
    defaultSample:
      "Student computing chapter for ambitious engineers at UET New Campus.",
    alphabet: "AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz 0123456789",
    usage:
      "Manifesto subheadings, navigation bars, registration forms, and readable editorial prose.",
  },
  {
    id: "mono",
    name: "JetBrains Mono",
    role: "Tabular Data, Serials & Tokens",
    fontClass: "font-mono tabular-data",
    weights: "Medium 500 · Semibold 600",
    tracking: "0em",
    lineHeight: "1.45",
    defaultSample: "PASS-26-0042 · PKR 400 · #FF6B1A",
    alphabet: "0123456789 #FF6B1A #13205C 1080x1080px",
    usage:
      "Reserved strictly for hex codes, dimensions, PKR amounts, timestamps, and pass serial IDs.",
  },
];

export const LOGO_GUIDELINES = {
  dos: [
    "Pair the white-wordmark transparent PNG exclusively with Obsidian (#111111), Deep Cobalt (#13205C), or dark event photography.",
    "Pair the black-wordmark transparent PNG or SVG master with Alabaster (#F1F1F1), white documents, and light apparel.",
    "Maintain clearspace equal to at least the width of the letter 'A' around all four sides of the prism lockup.",
    "Use Monochrome white or black marks for single-ink merchandise, embroidery, stamps, and photo watermarks.",
  ],
  donts: [
    "Never stretch, shear, rotate, or alter the aspect ratio of the chevron emblem or wordmark.",
    "Never recolor the five-stop orange-to-violet-to-cobalt chevron gradient with off-brand hues.",
    "Never place the dark wordmark on dark photography or the white wordmark on bright light surfaces.",
    "Never apply outer drop shadows, neon glows, heavy strokes, or crop away 'Student Chapter — UET-NC'.",
  ],
};
