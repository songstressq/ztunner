import type { SavedBuild } from "@/types/SavedBuild";

const ICONS_DIR = "/resources/images/agents/icons";
const SUNBRINGER_ID = "sunbringer";

const SUNBRINGER_ICON_BY_SKIN: Record<string, string> = {
  default: "sunbringer_eldreda (2)",
  "eldreda-alt": "sunbringer_eldreda",
  lindverne: "sunbringer_lindverne (2)",
  "lindverne-alt": "sunbringer_lindverne",
  dracaene: "sunbringer_dracaene (2)",
  "dracaene-alt": "sunbringer_dracaene",
};

const SUNBRINGER_MODAL_GIF = `${ICONS_DIR}/sunbringer (2).gif`;

let sunbringerSkinId = "default";

export function syncAgentSkins(
  builds: SavedBuild[],
  selectedBuildIds: (string | null)[],
) {
  for (const id of selectedBuildIds) {
    if (!id) continue;
    const build = builds.find((b) => b.id === id);
    if (build?.agentId === SUNBRINGER_ID) {
      sunbringerSkinId = build.skinId || "default";
      return;
    }
  }
}

export function getAgentIconSrc(
  agentId?: string | null,
  skinId?: string | null,
): string {
  if (!agentId || agentId === "gameMode") return `${ICONS_DIR}/game_mode.png`;
  if (agentId === SUNBRINGER_ID) {
    const key = skinId ?? sunbringerSkinId;
    const file =
      SUNBRINGER_ICON_BY_SKIN[key] ?? SUNBRINGER_ICON_BY_SKIN.default;
    return `${ICONS_DIR}/${file}.png`;
  }
  return `${ICONS_DIR}/${agentId}.png`;
}

export function getAgentModalIcon(agentId: string): {
  img: string;
  fallbackImg?: string;
} {
  const png = `${ICONS_DIR}/${agentId} (2).png`;
  if (agentId === SUNBRINGER_ID) {
    return { img: SUNBRINGER_MODAL_GIF, fallbackImg: png };
  }
  return { img: png };
}

export function getAnomalyIconName(
  anomalyType: string | undefined,
  fallbackAttribute: string,
): string {
  if (anomalyType === "genesisFlare") return "Genesis Flare";
  const raw = anomalyType || fallbackAttribute;
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
