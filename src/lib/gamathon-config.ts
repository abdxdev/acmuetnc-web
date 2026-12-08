import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { UPCOMING_CHAPTER_EVENTS, type ChapterEvent } from "@/data/events";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  getDefaultGamathonConfig,
  normalizeGamathonConfig,
  type GamathonConfig,
} from "@/lib/gamathon-config-types";

export const GAMATHON_CONFIG_TAG = "gamathon-config";
const SITE_CONFIG_KEY = "gamathon";
const LOCAL_CONFIG_PATH = path.join(
  process.cwd(),
  ".data",
  "gamathon-config.json"
);

async function readLocalGamathonConfig(): Promise<GamathonConfig | null> {
  try {
    const raw = await readFile(LOCAL_CONFIG_PATH, "utf8");
    return normalizeGamathonConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeLocalGamathonConfig(config: GamathonConfig): Promise<void> {
  await mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
  await writeFile(LOCAL_CONFIG_PATH, JSON.stringify(config, null, 2), "utf8");
}

/**
 * Uncached direct read from Supabase (or local fallback), used by Admin API
 * and POST /api/registrations where fresh reads matter immediately.
 */
export async function getGamathonConfigUncached(): Promise<{
  config: GamathonConfig;
  storageBackend: "supabase" | "local" | "default";
}> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("site_configs")
        .select("data")
        .eq("key", SITE_CONFIG_KEY)
        .maybeSingle();

      if (error) {
        console.error("[gamathon-config] Supabase read error:", error);
      } else if (data?.data) {
        return {
          config: normalizeGamathonConfig(data.data),
          storageBackend: "supabase",
        };
      } else {
        return {
          config: getDefaultGamathonConfig(),
          storageBackend: "supabase",
        };
      }
    } catch (err) {
      console.error("[gamathon-config] Supabase exception:", err);
    }
  }

  const local = await readLocalGamathonConfig();
  if (local) {
    return { config: local, storageBackend: "local" };
  }

  return { config: getDefaultGamathonConfig(), storageBackend: "default" };
}

/**
 * Cached Gamathon config for Server Components, sitemaps, and metadata.
 * Invalidated on-demand via `revalidateTag("gamathon-config", { expire: 0 })`
 * whenever an admin saves changes in /admin.
 */
export async function getGamathonConfig(): Promise<GamathonConfig> {
  "use cache";
  cacheTag(GAMATHON_CONFIG_TAG);
  cacheLife("minutes");

  const { config } = await getGamathonConfigUncached();
  return config;
}

export async function saveGamathonConfig(
  input: unknown,
  updatedBy: string
): Promise<{
  config: GamathonConfig;
  storageBackend: "supabase" | "local";
}> {
  const normalized = normalizeGamathonConfig(input);
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase.from("site_configs").upsert(
      {
        key: SITE_CONFIG_KEY,
        data: normalized,
        updated_by: updatedBy,
      },
      { onConflict: "key" }
    );

    if (error) {
      console.error("[gamathon-config] Supabase upsert error:", error);
      throw new Error("Could not save Gamathon configuration to Supabase.");
    }

    return { config: normalized, storageBackend: "supabase" };
  }

  await writeLocalGamathonConfig(normalized);
  return { config: normalized, storageBackend: "local" };
}

export async function findRegisterableEventById(
  eventId: string
): Promise<{
  event: ChapterEvent | null;
  config: GamathonConfig;
}> {
  const { config } = await getGamathonConfigUncached();
  const allEvents = [...config.tournaments, ...UPCOMING_CHAPTER_EVENTS];
  const event = allEvents.find((item) => item.id === eventId) ?? null;
  return { event, config };
}
