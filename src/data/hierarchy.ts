import rawHierarchy from "./hierarchy.json";

export type WingId = "executive" | "non-tech" | "tech";

export interface HierarchyTier {
  rank: number;
  key: string;
  label: string;
}

export interface HierarchyWing {
  id: WingId;
  label: string;
  description: string;
  colors: {
    primary: string;
    accent: string;
    icon: string;
    surface: string;
  };
}

export interface HierarchyPosition {
  id: string;
  title: string;
  shortTitle: string;
  alternateTitles?: string[];
  name: string;
  picture: string;
  description: string;
  duties: string[];
  rank: number;
  tier: string;
  wing: WingId;
  department: string | null;
  icon: string;
  nextInHierarchy: string | null;
  directReports: string[];
  supersedes: string[];
  chainOfCommand: string[];
  peers: string[];
  precedence: number;
  precededBy: string | null;
  precedes: string | null;
  bio: string;
  contact: {
    email: string;
    phone: string;
    linkedin: string;
    instagram: string;
  };
  source: {
    instagramPost: string;
    poster: string;
    photo: string;
  } | null;
}

export interface ChapterHierarchyData {
  meta: {
    organization: string;
    tagline: string;
    instagram: string;
    term: string;
    rootId: string;
    totalPositions: number;
    source: string;
    peopleCoverage: string;
  };
  tiers: HierarchyTier[];
  wings: HierarchyWing[];
  positions: HierarchyPosition[];
}

export const hierarchyData = rawHierarchy as unknown as ChapterHierarchyData;

export const positionsById: Record<string, HierarchyPosition> = Object.fromEntries(
  hierarchyData.positions.map((pos) => [pos.id, pos])
);

export function getChainOfCommand(positionId: string): HierarchyPosition[] {
  const pos = positionsById[positionId];
  if (!pos) return [];
  return [...pos.chainOfCommand, pos.id]
    .map((id) => positionsById[id])
    .filter((item): item is HierarchyPosition => Boolean(item));
}

export function getDirectReports(positionId: string): HierarchyPosition[] {
  const pos = positionsById[positionId];
  if (!pos) return [];
  return pos.directReports
    .map((id) => positionsById[id])
    .filter((item): item is HierarchyPosition => Boolean(item));
}

export function formatPhoneHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}
