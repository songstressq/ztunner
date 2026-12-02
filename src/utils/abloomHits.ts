const ABLOOM_HIT_RE =
  /^(?:(Fire|Ice|Electric|Physical|Ether|Wind) )?Abloom Multiplier$/;

export const isAbloomHitName = (name?: string): boolean =>
  !!name && ABLOOM_HIT_RE.test(name);

export const hasAbloomHit = (hits?: Array<{ name: string }>): boolean =>
  !!hits?.some((h) => isAbloomHitName(h.name));

export function getAbloomHitIndex(
  hits: Array<{ name: string }> | undefined,
  element?: string,
): number {
  if (!hits) return -1;
  if (element) {
    const specificName = `${element.charAt(0).toUpperCase()}${element
      .slice(1)
      .toLowerCase()} Abloom Multiplier`;
    const specificIdx = hits.findIndex((h) => h.name === specificName);
    if (specificIdx >= 0) return specificIdx;
  }
  return hits.findIndex((h) => h.name === "Abloom Multiplier");
}

export function getAbloomMultiplier(
  skill:
    | {
        hits: Array<{ name: string }>;
        levels: Array<{ level: number; multipliers: Array<number | string> }>;
      }
    | undefined,
  level: number,
  element?: string,
): number {
  if (!skill) return 0;
  const idx = getAbloomHitIndex(skill.hits, element);
  if (idx < 0) return 0;
  const levelData =
    skill.levels.find((l) => l.level === level) ?? skill.levels[0];
  const raw = Number(levelData?.multipliers?.[idx]);
  return Number.isFinite(raw) ? raw / 100 : 0;
}
