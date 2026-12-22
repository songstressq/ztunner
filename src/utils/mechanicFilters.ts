import type { UnifiedStats } from "@/types/Agent";
import { ingameEffectsRegistry } from "@/data/ingameEffectsRegistry";

export type Mechanic = "anomaly" | "disorder" | "vortex" | "abloom";

export const MECHANICS: Mechanic[] = [
  "anomaly",
  "disorder",
  "vortex",
  "abloom",
];

export const MECHANIC_FLAGS: Record<Mechanic, string> = {
  anomaly: "doesApplyToAnomaly",
  disorder: "doesApplyToDisorder",
  vortex: "doesApplyToVortex",
  abloom: "doesApplyToAbloom",
};

export type MechanicStats = Record<Mechanic, UnifiedStats>;

const baseId = (id: string) => id.replace(/_conditional$/, "");

/** false => el efecto NO entra en esa mecánica. Sin flag (o true) => entra. */
export function effectAppliesToMechanic(
  effect: any,
  mechanic: Mechanic,
): boolean {
  return effect?.condition?.[MECHANIC_FLAGS[mechanic]] !== false;
}

export function filterEffectsForMechanic<T>(
  effects: T[] | undefined | null,
  mechanic: Mechanic,
): T[] {
  return (effects ?? []).filter((e) => effectAppliesToMechanic(e, mechanic));
}

/** Copia del mapa de efectos activos sin los efectos excluidos de esa mecánica. */
export function filterActiveEffectsForMechanic<T extends Record<string, any>>(
  active: T | undefined | null,
  mechanic: Mechanic,
): T {
  const out: Record<string, any> = {};
  Object.entries(active ?? {}).forEach(([id, state]) => {
    const effect = ingameEffectsRegistry[baseId(id)];
    if (effect && !effectAppliesToMechanic(effect, mechanic)) return;
    out[id] = state;
  });
  return out as T;
}

/** Mecánicas que tienen al menos un efecto ACTIVO que las excluye. */
export function getAffectedMechanics(
  ...maps: Array<Record<string, any> | undefined | null>
): Set<Mechanic> {
  const affected = new Set<Mechanic>();
  maps.forEach((map) =>
    Object.entries(map ?? {}).forEach(([id, state]) => {
      if (!state?.enabled) return;
      const effect = ingameEffectsRegistry[baseId(id)];
      if (!effect) return;
      MECHANICS.forEach((m) => {
        if (!effectAppliesToMechanic(effect, m)) affected.add(m);
      });
    }),
  );
  return affected;
}

/**
 * Stats por mecánica. Solo recalcula las mecánicas afectadas;
 * el resto reutiliza el mismo objeto de stats.
 */
export function buildMechanicStats(
  base: UnifiedStats,
  affected: Set<Mechanic>,
  compute: (mechanic: Mechanic) => UnifiedStats,
): MechanicStats {
  const out = {} as MechanicStats;
  MECHANICS.forEach((m) => {
    out[m] = affected.has(m) ? compute(m) : base;
  });
  return out;
}
