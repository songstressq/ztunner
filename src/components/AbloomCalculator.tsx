import { useEffect, useMemo } from "react";
import type { Agent, UnifiedStats } from "@/types/Agent";
import type { Enemy } from "@/types/Enemy";
import type { DamageSkill } from "@/types/DamageSkill";
import type { CollectedBonuses } from "@/utils/damageBonusCollector";
import type { AnomalyBonuses } from "@/utils/anomalyBonusCollector";
import { collectDamageBonuses } from "@/utils/damageBonusCollector";
import { collectAnomalyBonuses } from "@/utils/anomalyBonusCollector";
import {
  calculateAbloomDamage,
  type DefenseBreakdown,
} from "@/utils/anomalyCalculator";
import { hasAbloomHit, getAbloomMultiplier } from "@/utils/abloomHits";
import { ANOMALY_DEFINITIONS } from "@/types/Anomaly";
import { ingameEffectsRegistry } from "@/data/ingameEffectsRegistry";
import { agents } from "@/data/agents";
import { formatAnomalyType } from "@/utils/statFormatters";
import NeonSelect from "@/components/NeonSelect";
import AbloomBonusesPanel from "@/components/AbloomBonusesPanel";
import type { CalculatorUIState } from "@/context/SessionContext";
import { effectAppliesToMechanic } from "@/utils/mechanicFilters";

const DEFAULT_ABLOOM_LEVEL = 11;
const GLYPHS = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

interface Props {
  agent: Agent;
  unifiedStats: UnifiedStats;
  selectedEnemy: Enemy | null;
  stunMultiplier: number;
  getDefenseBreakdown: (
    damageType: string,
    penRatio: number,
    penFlat: number,
    additionalDefShred?: number,
  ) => DefenseBreakdown;
  teamSlotsInfo?: Array<{
    slotIndex: number;
    agentName: string;
    attribute?: string;
    stats?: UnifiedStats;
    activeEffects?: Record<string, { enabled: boolean; stacks: number }>;
    agent?: Agent;
  }>;
  currentSlotIndex: number;
  initialStats?: { anomalyMastery?: number; anomalyProficiency?: number };
  damageBonuses?: CollectedBonuses;
  anomalyBonuses: AnomalyBonuses;
  teamEffects?: Record<string, any>;
  calculatorState: CalculatorUIState;
  onCalculatorStateChange: (
    updater: (prev: CalculatorUIState) => CalculatorUIState,
  ) => void;
  theme?: string;
}

const collectAbloomSkills = (agent: Agent): DamageSkill[] => {
  const s: any = (agent as any).skills;
  if (!s) return [];
  const all: DamageSkill[] = [
    ...(s.basicAttacks || []),
    ...(s.dashAttacks || []),
    ...(s.dodgeCounters || []),
    ...(s.specialAttacks || []),
    ...(s.exSkills || []),
    ...(s.ultimate || []),
    ...(s.chainAttacks || []),
    ...(s.quickAssists || []),
    ...(s.perfectAssists || []),
    ...(s.assistFollowup || []),
    ...(s.mindscapeAbilities || []),
  ];
  return all.filter((sk) => hasAbloomHit(sk.hits));
};

const capitalize = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const getPossessive = (name: string) => {
  const clean = name.trim();
  return clean.charAt(clean.length - 1).toLowerCase() === "s"
    ? `${clean}'`
    : `${clean}'s`;
};

const formatNumber = (n: number) => Math.round(n).toLocaleString("en-US");

export default function AbloomCalculator({
  agent,
  unifiedStats,
  selectedEnemy,
  stunMultiplier,
  getDefenseBreakdown,
  teamSlotsInfo = [],
  currentSlotIndex,
  initialStats,
  damageBonuses,
  anomalyBonuses,
  teamEffects,
  calculatorState,
  onCalculatorStateChange,
  theme: propTheme,
}: Props) {
  const theme = propTheme || agent.themeColor || "#7EFFDB";

  const abloomSelectedAttribute = calculatorState.abloomSelectedAttribute ?? "";
  const abloomSkillId = calculatorState.abloomSkillId ?? null;
  const abloomCoreId = calculatorState.abloomCoreId ?? null;
  const abloomSkillLevel =
    calculatorState.abloomSkillLevel ?? DEFAULT_ABLOOM_LEVEL;

  const patchState = (patch: Partial<CalculatorUIState>) =>
    onCalculatorStateChange((prev) => ({ ...prev, ...patch }));

  const abloomEntries = useMemo(() => collectAbloomSkills(agent), [agent]);
  const leveledSkills = useMemo(
    () => abloomEntries.filter((s) => s.levels.length > 1),
    [abloomEntries],
  );
  const coreSkills = useMemo(
    () => abloomEntries.filter((s) => s.levels.length <= 1),
    [abloomEntries],
  );

  useEffect(() => {
    if (abloomSkillId || abloomCoreId) return;
    if (leveledSkills.length > 0) {
      patchState({ abloomSkillId: leveledSkills[0].id });
    } else if (coreSkills.length > 0) {
      patchState({ abloomCoreId: coreSkills[0].id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leveledSkills, coreSkills, abloomSkillId, abloomCoreId]);

  const selectedSkill = leveledSkills.find((s) => s.id === abloomSkillId);
  const selectedCore = coreSkills.find((s) => s.id === abloomCoreId);
  const activeSource = selectedSkill ?? selectedCore;

  const availableLevels = selectedSkill
    ? selectedSkill.levels.map((l) => l.level)
    : [];
  const maxLevel = Math.max(...availableLevels, 1);
  const effectiveLevel =
    availableLevels.length === 0
      ? 1
      : availableLevels.includes(abloomSkillLevel)
        ? abloomSkillLevel
        : availableLevels.reduce((prev, curr) =>
            Math.abs(curr - abloomSkillLevel) <
            Math.abs(prev - abloomSkillLevel)
              ? curr
              : prev,
          );
  const dynamicLevels = Array.from({ length: maxLevel }, (_, i) => i + 1);

  const anomalyOptions = useMemo(() => {
    const options: Array<{ value: string; label: string }> = [
      { value: "none", label: "None" },
    ];
    teamSlotsInfo.forEach((slot) => {
      if (!slot || slot.agentName === "Empty") return;
      const slotAgent =
        slot.agent ??
        agents.find(
          (a) => a.displayName === slot.agentName || a.name === slot.agentName,
        );
      const attr =
        slotAgent?.anomalyAttribute?.type ?? slot.attribute?.toLowerCase();
      if (!attr) return;
      const def = ANOMALY_DEFINITIONS[attr];
      if (!def) return;
      options.push({
        value: `${slot.slotIndex}:${attr}`,
        label: `Slot ${slot.slotIndex + 1}: ${slot.agentName} (${formatAnomalyType(def.anomalyType)})`,
      });
    });
    return options;
  }, [teamSlotsInfo]);

  const ownerData = useMemo(() => {
    if (!abloomSelectedAttribute) return null;
    const [slotStr, attr] = abloomSelectedAttribute.split(":");
    const slotIndex = Number(slotStr);
    const def = ANOMALY_DEFINITIONS[attr];
    if (Number.isNaN(slotIndex) || !def) return null;

    const element = (def.parentAttribute ?? attr) as string;
    const isSelf = slotIndex === currentSlotIndex;

    let stats = unifiedStats;
    let dmgB: CollectedBonuses | undefined = damageBonuses;
    let anomB: AnomalyBonuses | undefined = anomalyBonuses;
    let ownerName = agent.displayName || agent.name;

    if (!isSelf) {
      const info = teamSlotsInfo.find((s) => s.slotIndex === slotIndex);
      if (!info?.stats || !info.activeEffects || !info.agent) return null;

      stats = (info as any).mechanicStats?.abloom ?? info.stats;
      ownerName = info.agentName;

      const active = info.activeEffects as Record<string, any>;
      const effs = Object.keys(active)
        .filter((id) => active[id]?.enabled)
        .map((id) => ingameEffectsRegistry[id])
        .filter(Boolean)
        .filter((e) => effectAppliesToMechanic(e, "abloom"));

      const skillLevels: Record<string, number> = {};
      const overclockLevels: Record<string, number> = {};
      Object.entries(active).forEach(([id, st]) => {
        if (!st?.enabled) return;
        if (st.skillLevel !== undefined) skillLevels[id] = st.skillLevel;
        if (st.overclockLevel !== undefined)
          overclockLevels[id] = st.overclockLevel;
      });
      if (teamEffects) {
        Object.entries(teamEffects).forEach(([id, st]: [string, any]) => {
          if (!st?.enabled || st.ownerAgentId !== info.agent!.id) return;
          if (st.skillLevel !== undefined) skillLevels[id] = st.skillLevel;
          if (st.overclockLevel !== undefined)
            overclockLevels[id] = st.overclockLevel;
        });
      }

      anomB = collectAnomalyBonuses(
        effs,
        active,
        stats,
        stats,
        {},
        {},
        info.agent.id,
        attr as any,
        info.agent.specialty,
      );
      dmgB = collectDamageBonuses(
        effs,
        active,
        skillLevels,
        overclockLevels,
        stats,
        {},
        teamEffects,
        info.agent.id,
        info.agent.specialty,
      );
    }

    if (!dmgB || !anomB) return null;

    const dmgBonus =
      (dmgB.global || 0) +
      (dmgB.elements?.[element] || 0) +
      ((stats.attributeDmgBonus as any)?.[element] || 0);

    const anomalyDmgBonus =
      (anomB.anomalyDmgBonus || 0) +
      (anomB.perAnomalyType?.[def.anomalyType]?.dmgBonus || 0);

    return { stats, element, def, attr, dmgBonus, anomalyDmgBonus, ownerName };
  }, [
    abloomSelectedAttribute,
    currentSlotIndex,
    unifiedStats,
    damageBonuses,
    anomalyBonuses,
    teamSlotsInfo,
    teamEffects,
    agent,
  ]);

  if (abloomEntries.length === 0) return null;
  if (!selectedEnemy) return null;

  const selectedElement = ownerData?.element;
  const hitValue = selectedSkill
    ? getAbloomMultiplier(selectedSkill, effectiveLevel, selectedElement)
    : getAbloomMultiplier(
        selectedCore,
        selectedCore?.levels[0]?.level ?? 1,
        selectedElement,
      );

  const abloomCfg = (activeSource as any)?.abloom as
    | {
        mode?: "multiplier" | "ratio";
        scalesWith?:
          | "initialAnomalyMastery"
          | "anomalyProficiency"
          | "anomalyMastery";
        per?: number;
        stepped?: boolean;
      }
    | undefined;
  const isRatio = abloomCfg?.mode === "ratio";
  const scalesWith = abloomCfg?.scalesWith;
  const scalePer = abloomCfg?.per ?? 10;

  const scaleStat = !scalesWith
    ? 0
    : scalesWith === "initialAnomalyMastery"
      ? (initialStats?.anomalyMastery ?? 0)
      : scalesWith === "anomalyProficiency"
        ? unifiedStats.anomalyProficiency
        : unifiedStats.anomalyMastery;
  const scaleUnits = scalesWith
    ? abloomCfg?.stepped
      ? Math.floor(scaleStat / scalePer)
      : scaleStat / scalePer
    : 1;
  const scaleLabel =
    scalesWith === "initialAnomalyMastery"
      ? "initial AM"
      : scalesWith === "anomalyProficiency"
        ? "AP"
        : "AM";

  const multiplierFlat =
    hitValue > 0 ? (damageBonuses?.abloomMultiplier ?? 0) : 0;

  const scalingBonus = scalesWith ? (damageBonuses?.abloomScaling ?? 0) : 0;
  const scaledHit = hitValue * scaleUnits * (1 + scalingBonus);
  const ratioBase = scaledHit;
  const anomalyBaseMult = ownerData?.def.baseMultiplier ?? 0;

  const baseMultiplier = scaledHit;
  const totalMultiplier =
    hitValue > 0
      ? isRatio
        ? (scaledHit + multiplierFlat) * anomalyBaseMult
        : scaledHit + multiplierFlat
      : 0;
  const noAbloomForElement = !!ownerData && !!activeSource && hitValue === 0;

  const abloomDmgBonus = damageBonuses?.abloomDmgBonus ?? 0;
  const abloomDefShred = damageBonuses?.abloomDefShred ?? 0;
  const baseAnomalyCrit = damageBonuses?.anomalyCritDmgTotal ?? 0;
  const abloomCrit = damageBonuses?.abloomCritDmgTotal ?? 0;
  const canCrit = baseAnomalyCrit > 0;
  const critTotal = canCrit ? baseAnomalyCrit + abloomCrit : 0;

  const defense = ownerData
    ? getDefenseBreakdown(
        ownerData.element,
        ownerData.stats.penRatio || 0,
        ownerData.stats.pen || 0,
        abloomDefShred,
      )
    : null;

  const calc =
    ownerData && defense && activeSource && totalMultiplier > 0
      ? calculateAbloomDamage({
          multiplier: totalMultiplier,
          stats: ownerData.stats,
          dmgBonus: ownerData.dmgBonus,
          anomalyDmgBonus: ownerData.anomalyDmgBonus,
          abloomDmgBonus,
          stunMultiplier,
          defense,
          critDmg: critTotal,
        })
      : null;

  //const hasAbloomBonus = !!calc && calc.abloomMod !== 1;
  const hasStun = stunMultiplier > 0;

  const v = {
    atk: ownerData?.stats.atk ?? 0,
    ap: ownerData?.stats.anomalyProficiency ?? 0,
    base: calc?.baseDamage ?? 0,
    withAP: calc?.withAP ?? 0,
    withBuff: calc?.withBuffLevel ?? 0,
    dmgBonus: ownerData?.dmgBonus ?? 0,
    anomBonus: ownerData?.anomalyDmgBonus ?? 0,
    afterDmg: calc?.afterDmg ?? 0,
    afterAnom: calc?.afterAnom ?? 0,
    //afterAbloom: calc?.afterAbloom ?? 0,
    afterStun: calc?.damageAfterStun ?? 0,
    afterDef: calc?.damageAfterDef ?? 0,
    real: calc?.realDamage ?? 0,
    crit: calc?.realCritDamage ?? 0,
    effectiveDef: defense?.effectiveDef ?? 0,
    defMult: defense?.defMultiplier ?? 0,
    resMult: defense?.resMultiplier ?? 0,
  };

  const iconElement = capitalize(
    ownerData?.element ?? agent.attribute.toLowerCase(),
  );

  let step = 4;
  const nextStep = () => GLYPHS[step++];

  const anomalyValueLabel = (() => {
    const found = anomalyOptions.find(
      (o) => o.value === abloomSelectedAttribute,
    );
    return found && abloomSelectedAttribute !== ""
      ? found.label
      : "Select anomaly...";
  })();

  const multiplierDetail = isRatio
    ? `${((ratioBase + multiplierFlat) * 100).toFixed(1)}% × ${(anomalyBaseMult * 100).toFixed(1)}%`
    : multiplierFlat > 0
      ? `${(baseMultiplier * 100).toFixed(1)}% + ${(multiplierFlat * 100).toFixed(1)}%`
      : `${(baseMultiplier * 100).toFixed(1)}%`;

  return (
    <>
      <div className="anomaly_summary-main_wrapper">
        <div className="anomaly-grid-header">
          <div className="anomaly-title-with-icon">
            <img
              src={`/resources/images/icons/attributes/${iconElement}.png`}
              alt={iconElement}
              className="anomaly-attribute-icon"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="anomaly-title-text">
              {getPossessive(agent.displayName || agent.name)} Abloom DMG
            </span>
          </div>
        </div>

        {/* Previous Anomaly Attribute */}
        <div className="disorder-selector-wrapper">
          <div className="disorder-selector-header">
            <label>Previous Anomaly Attribute:</label>
          </div>
          <div className="disorder-selector-neon">
            <NeonSelect
              value={anomalyValueLabel}
              options={anomalyOptions}
              onChange={(value: string) => {
                if (!value) return;
                patchState({
                  abloomSelectedAttribute: value === "none" ? "" : value,
                });
              }}
              theme={theme}
              variant="enemy"
            />
          </div>
        </div>

        {/* Abloom Skill (con niveles) */}
        {leveledSkills.length > 0 && (
          <div className="disorder-selector-wrapper">
            <div className="disorder-selector-header">
              <label>Abloom Skill:</label>
            </div>
            <div className="disorder-selector-neon">
              <NeonSelect
                value={selectedSkill?.name || "Select a skill..."}
                options={leveledSkills.map((s) => ({
                  value: s.id,
                  label: s.name,
                }))}
                onChange={(value: string) =>
                  patchState({ abloomSkillId: value, abloomCoreId: null })
                }
                theme={theme}
                variant="enemy"
              />
            </div>

            {selectedSkill && (
              <div
                className="skill_selector-level_setter"
                style={{ marginTop: 12 }}
              >
                <label className="abloom_selector-header">
                  Abloom Skill Level:
                </label>
                <div className="skill_selector-buttons_container">
                  {dynamicLevels.map((level) => {
                    const isAvailable = availableLevels.includes(level);
                    const isSelected = effectiveLevel === level;
                    const isActive =
                      isSelected || (isAvailable && level < effectiveLevel);
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => {
                          if (isAvailable)
                            patchState({ abloomSkillLevel: level });
                        }}
                        disabled={!isAvailable}
                        className="skill_selector-level_buttons"
                        style={{
                          background: isActive
                            ? `linear-gradient(135deg, ${theme}, ${theme}aa)`
                            : isAvailable
                              ? "#414141"
                              : "#222",
                          color: isActive
                            ? "#ffffffee"
                            : isAvailable
                              ? "#c4c3c3"
                              : "#666",
                          cursor: isAvailable ? "pointer" : "not-allowed",
                          fontWeight: isActive ? "bold" : "normal",
                          boxShadow: isActive
                            ? `0 0 20px ${theme}55, inset 0 0 20px ${theme}33`
                            : "none",
                          borderColor: isActive ? theme : "#444",
                        }}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Abloom Core (fijo) */}
        {coreSkills.length > 0 && (
          <div className="disorder-selector-wrapper">
            <div className="disorder-selector-header">
              <label>Abloom Core:</label>
            </div>
            <div className="disorder-selector-neon">
              <NeonSelect
                value={selectedCore?.name || "Select a core ability..."}
                options={coreSkills.map((s) => ({
                  value: s.id,
                  label: s.name,
                }))}
                onChange={(value: string) =>
                  patchState({ abloomCoreId: value, abloomSkillId: null })
                }
                theme={theme}
                variant="enemy"
              />
            </div>
          </div>
        )}

        {/* Multiplier / Ratio */}
        {/* Multiplier / Ratio */}
        <div className="skill_selector-description">
          <p className="luminize-description-text">
            {isRatio ? (
              <>
                Ratio: {(hitValue * 100).toFixed(1)}%
                {scalesWith &&
                  ` × ${scaleUnits.toFixed(abloomCfg?.stepped ? 0 : 2)} (${scaleLabel} ${scaleStat.toFixed(1)} / ${scalePer})${scalingBonus > 0 ? ` × ${(1 + scalingBonus).toFixed(2)}` : ""}`}{" "}
                = {(ratioBase * 100).toFixed(1)}%
                {multiplierFlat > 0 && (
                  <span style={{ color: theme }}>
                    {" "}
                    + {(multiplierFlat * 100).toFixed(1)}% →{" "}
                    {((ratioBase + multiplierFlat) * 100).toFixed(1)}%
                  </span>
                )}
                {ownerData &&
                  ` of the original ${formatAnomalyType(ownerData.def.anomalyType)} instance (${(anomalyBaseMult * 100).toFixed(1)}%) → ATK × ${(totalMultiplier * 100).toFixed(1)}%`}
              </>
            ) : (
              <>
                Multiplier: {(hitValue * 100).toFixed(1)}%
                {scalesWith
                  ? ` × ${scaleUnits.toFixed(abloomCfg?.stepped ? 0 : 2)} (${scaleLabel} ${scaleStat.toFixed(1)} / ${scalePer})${scalingBonus > 0 ? ` × ${(1 + scalingBonus).toFixed(2)}` : ""} = ${(baseMultiplier * 100).toFixed(1)}%`
                  : selectedSkill
                    ? ` (Lv. ${effectiveLevel})`
                    : " (fixed)"}
                {multiplierFlat > 0 && (
                  <span style={{ color: theme }}>
                    {" "}
                    + {(multiplierFlat * 100).toFixed(1)}% →{" "}
                    {(totalMultiplier * 100).toFixed(1)}%
                  </span>
                )}
              </>
            )}
          </p>
          {noAbloomForElement && (
            <p className="luminize-description-text">
              This Abloom doesn't trigger with a{" "}
              {capitalize(selectedElement ?? "")} Anomaly.
            </p>
          )}
        </div>

        {/* Grid de cálculo (placeholder en 0 si no hay anomalía) */}
        <div className="anomaly-grid">
          <div className="anomaly-grid-header-row">
            <div className="anomaly-header-cell step">#</div>
            <div className="anomaly-header-cell calculation">Calculation</div>
            <div className="anomaly-header-cell before">Before</div>
            <div className="anomaly-header-cell arrow">→</div>
            <div className="anomaly-header-cell after">After</div>
          </div>

          {/* ① Base */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">①</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">Base Abloom DMG</span>
              <span className="calc-detail">ATK × {multiplierDetail}</span>
            </div>
            <div className="anomaly-row-cell before">{formatNumber(v.atk)}</div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-value">
              {formatNumber(v.base)}
            </div>
          </div>

          {/* ② AP */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">②</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">AP Multiplier</span>
              <span className="calc-detail">{Math.round(v.ap)} AP × 0.01</span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.base)}
            </div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-ap">
              {(v.ap / 100).toFixed(2)}
            </div>
          </div>

          {/* ③ After AP */}
          <div className="anomaly-grid-row highlight-row">
            <div className="anomaly-row-cell step">③</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">After AP</span>
              <span className="calc-detail">Base × AP</span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.base)}
            </div>
            <div className="anomaly-row-cell arrow">=</div>
            <div className="anomaly-row-cell after highlight-value">
              {formatNumber(v.withAP)}
            </div>
          </div>

          {/* ④ Buff Level */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">④</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">Buff Level</span>
              <span className="calc-detail">Lv.60 Multiplier</span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.withAP)}
            </div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-ap">2.00</div>
          </div>

          {/* DMG% Mod */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">{nextStep()}</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">DMG% Mod</span>
              <span className="calc-detail">
                +{(v.dmgBonus * 100).toFixed(1)}%
              </span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.withBuff)}
            </div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-bonus">
              {formatNumber(v.afterDmg)}
            </div>
          </div>

          {/* Anomaly Bonus (Anomaly DMG + Abloom DMG: mismo bucket aditivo) */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">{nextStep()}</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">Anomaly Bonus</span>
              <span className="calc-detail">
                +{((v.anomBonus + abloomDmgBonus) * 100).toFixed(1)}%
                {abloomDmgBonus > 0 &&
                  ` (${(v.anomBonus * 100).toFixed(1)}% + ${(abloomDmgBonus * 100).toFixed(1)}%)`}
              </span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.afterDmg)}
            </div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-bonus">
              {formatNumber(v.afterAnom)}
            </div>
          </div>

          {/* Stun */}
          {hasStun && (
            <div className="anomaly-grid-row stun-row">
              <div className="anomaly-row-cell step">{nextStep()}</div>
              <div className="anomaly-row-cell calculation">
                <span className="calc-label">Stun</span>
                <span className="calc-detail">+{stunMultiplier}%</span>
              </div>
              <div className="anomaly-row-cell before">
                {formatNumber(v.afterAnom)}
              </div>
              <div className="anomaly-row-cell arrow">×</div>
              <div className="anomaly-row-cell after highlight-stun">
                {formatNumber(v.afterStun)}
              </div>
            </div>
          )}

          {/* Enemy DEF */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">{nextStep()}</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">Enemy DEF</span>
              <span className="calc-detail">
                794 / (794 + {formatNumber(v.effectiveDef)})
                {abloomDefShred > 0 &&
                  ` · Abloom DEF Shred ${(abloomDefShred * 100).toFixed(0)}%`}
              </span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.afterStun)}
            </div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-ap">
              ({v.defMult.toFixed(4)}×)
            </div>
          </div>

          {/* Enemy RES */}
          <div className="anomaly-grid-row">
            <div className="anomaly-row-cell step">{nextStep()}</div>
            <div className="anomaly-row-cell calculation">
              <span className="calc-label">Enemy RES</span>
              <span className="calc-detail">
                {defense ? ((1 - v.resMult) * 100).toFixed(1) : "0.0"}% RES
              </span>
            </div>
            <div className="anomaly-row-cell before">
              {formatNumber(v.afterDef)}
            </div>
            <div className="anomaly-row-cell arrow">×</div>
            <div className="anomaly-row-cell after highlight-bonus">
              ({v.resMult.toFixed(3)}×)
            </div>
          </div>

          {/* Total */}
          <div className="anomaly-grid-total-row">
            <div className="anomaly-row-cell step">☑</div>
            <div className="anomaly-row-cell calculation">
              <span className="total-label">Final Abloom DMG</span>
              <span className="total-target">vs {selectedEnemy.name}</span>
            </div>
            <div className="anomaly-row-cell before" />
            <div className="anomaly-row-cell arrow">=</div>
            <div className="anomaly-row-cell after total-value">
              {formatNumber(v.real)}
            </div>
          </div>

          {/* CRIT: solo si existe anomalyCritDmgBonus base (> 0) */}
          {canCrit && (
            <div className="anomaly-grid-total-row">
              <div className="anomaly-row-cell step">▤</div>
              <div className="anomaly-row-cell calculation">
                <span className="total-label">Final Abloom CRIT DMG</span>
                <span className="total-target">
                  Anomaly CRIT DMG: {(baseAnomalyCrit * 100).toFixed(0)}%
                  {abloomCrit > 0 &&
                    ` + Abloom: ${(abloomCrit * 100).toFixed(0)}%`}{" "}
                  = {(critTotal * 100).toFixed(0)}%
                </span>
              </div>
              <div className="anomaly-row-cell before" />
              <div className="anomaly-row-cell arrow">=</div>
              <div className="anomaly-row-cell after crit-value">
                {formatNumber(v.crit)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Abloom DMG Bonuses Panel */}
      <AbloomBonusesPanel bonuses={damageBonuses} />
    </>
  );
}
