import { useState } from "react";
import type {
  CollectedBonuses,
  BonusSource,
} from "@/utils/damageBonusCollector";
import { getAgentIconSrc } from "@/utils/agentIcons";

interface Props {
  bonuses?: CollectedBonuses;
  className?: string;
}

const getSourceIcon = (source: BonusSource) => {
  if (source.source === "gameMode") {
    return (
      <img
        src="/resources/images/agents/icons/game_mode.png"
        alt="Game Mode"
        className="damage_panel-item_summary-icon"
        title="Game Mode"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    );
  }
  if (source.ownerAgentId) {
    return (
      <img
        src={getAgentIconSrc(source.ownerAgentId)}
        alt={source.ownerDisplayName || source.ownerAgentId}
        className="damage_panel-item_summary-icon"
        title={source.ownerDisplayName || source.ownerAgentId}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    );
  }
  switch (source.source) {
    case "core":
      return "⭐";
    case "wEngine":
      return "⚙️";
    case "discSet":
      return "💿";
    case "mindscape":
      return "🧠";
    default:
      return "📦";
  }
};

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;

export default function AbloomBonusesPanel({ bonuses, className = "" }: Props) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    abloomDmg: true,
    abloomMultiplier: true,
    abloomCrit: true,
    abloomDefShred: true,
  });

  const toggle = (section: string) =>
    setExpanded((prev) => ({ ...prev, [section]: !prev[section] }));

  const sources = bonuses?.sources ?? [];
  const dmgSources = sources.filter((s) => s.type === "abloomDmgBonus");
  const multSources = sources.filter((s) => s.type === "abloomMultiplier");
  const critSources = sources.filter((s) => s.type === "abloomCritDmg");
  const defSources = sources.filter((s) => s.type === "abloomDefShred");

  const totalDmg = bonuses?.abloomDmgBonus ?? 0;
  const totalMult = bonuses?.abloomMultiplier ?? 0;
  const totalCrit = bonuses?.abloomCritDmgTotal ?? 0;
  const totalDef = bonuses?.abloomDefShred ?? 0;

  const hasAny =
    dmgSources.length > 0 ||
    multSources.length > 0 ||
    critSources.length > 0 ||
    defSources.length > 0;

  const renderSources = (list: BonusSource[]) => (
    <div className="damage_panel-item_summary">
      {list.map((source, index) => (
        <div
          key={`${source.id}-${index}`}
          className="damage_panel-item_summary-container"
        >
          <div className="damage_panel-item_summary-text">
            <div className="damage_panel-item_summary-grid_area_1">
              <span>{getSourceIcon(source)}</span>
            </div>
            <div className="damage_panel-item_summary-grid_area_2">
              <span>{source.name}</span>
              {(source.stacks ?? 1) > 1 && (
                <span className="damage_panel-item_summary-stacks">
                  x{source.stacks}
                </span>
              )}
            </div>
          </div>
          <span className="damage_panel-item_summary-tag">
            +{pct(source.value)}
          </span>
        </div>
      ))}
    </div>
  );

  const renderSection = (
    key: string,
    title: string,
    total: number,
    list: BonusSource[],
  ) =>
    list.length > 0 && (
      <div className="damage_panel-item_container">
        <div className="damage_panel-item_header" onClick={() => toggle(key)}>
          <span className="damage_panel-item_header-arrow">
            {expanded[key] ? "▼" : "▶"}
          </span>
          <span className="damage_panel-item_header-title">{title}</span>
          <span className="damage_panel-item_header-tag">+{pct(total)}</span>
        </div>
        {expanded[key] && renderSources(list)}
      </div>
    );

  return (
    <div className={`damage_bonuses_panel-main_wrapper ${className}`}>
      {/* Resumen rápido */}
      <div className="damage_panel-header_container">
        <span className="damage_panel-header_text">
          Total Abloom DMG Bonus:
        </span>
        <span className="damage_panel-header_tag">{pct(totalDmg)}</span>
      </div>

      {totalMult > 0 && (
        <div className="damage_panel-header_container">
          <span className="damage_panel-header_text">
            Total Abloom Multiplier Bonus:
          </span>
          <span className="damage_panel-header_tag">+{pct(totalMult)}</span>
        </div>
      )}

      {totalCrit > 0 && (
        <div className="damage_panel-header_container">
          <span className="damage_panel-header_text">
            Total Abloom CRIT DMG Bonus:
          </span>
          <span className="damage_panel-header_tag">+{pct(totalCrit)}</span>
        </div>
      )}

      {totalDef > 0 && (
        <div className="damage_panel-header_container">
          <span className="damage_panel-header_text">
            Total Abloom DEF Shred:
          </span>
          <span className="damage_panel-header_tag">+{pct(totalDef)}</span>
        </div>
      )}

      {renderSection("abloomDmg", "Abloom DMG Bonuses", totalDmg, dmgSources)}
      {renderSection(
        "abloomMultiplier",
        "Abloom Multiplier Bonuses",
        totalMult,
        multSources,
      )}
      {renderSection(
        "abloomCrit",
        "Abloom CRIT DMG Bonuses",
        totalCrit,
        critSources,
      )}
      {renderSection(
        "abloomDefShred",
        "Abloom DEF Shred Bonuses",
        totalDef,
        defSources,
      )}

      {!hasAny && (
        <div className="damage_panel-no_active_bonuses">
          <p className="damage_panel-no_effects_found">
            No active Abloom bonuses
          </p>
          <p className="damage_panel-enable_some_effects">
            Enable some in-game effects in the effects section above to see them
            here.
          </p>
        </div>
      )}
    </div>
  );
}
