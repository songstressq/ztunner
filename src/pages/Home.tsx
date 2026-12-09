import React, { useState, useEffect, useCallback, useMemo } from "react";
import "../styles/other.css";
import TypingAnimation from "../components/TypingAnimation";
import { useSession } from "@/context/SessionContext";
import { agents } from "@/data/agents";
import Footer from "@/components/Footer";
import LatestYouTubeVideo from "../components/LatestYouTubeVideo";

const Home = () => {
  const { homeSession } = useSession();
  const dominantTheme = homeSession.dominantTheme || "#7EFFDB";

  const [showSubtitle, setShowSubtitle] = useState(false);
  const [typingComplete, setTypingComplete] = useState(false);
  const [imageError, setImageError] = useState(false);

  const dominantAgent = useMemo(() => {
    const armorerMatch = agents.find(
      (a) =>
        a.themeColor === dominantTheme &&
        a.specialty?.toLowerCase() === "armorer",
    );
    if (armorerMatch) return armorerMatch;
    return agents.find((a) => a.themeColor === dominantTheme) || null;
  }, [dominantTheme]);

  const imageUrl = useMemo(() => {
    if (dominantAgent && !imageError) {
      return `/resources/images/agents/mindscape/${dominantAgent.id}_mindscape.png`;
    }
    return "";
  }, [dominantAgent, imageError]);

  const shouldShowImage = !!imageUrl && !imageError;

  const onTitleComplete = useCallback(() => {
    setShowSubtitle(true);
  }, []);

  const onSubtitleComplete = useCallback(() => {
    setTypingComplete(true);
  }, []);

  const dominantEmptyStyle = {
    backgroundImage: `linear-gradient(to right bottom, ${dominantTheme}11, ${dominantTheme}22, ${dominantTheme}55, ${dominantTheme}22, ${dominantTheme}11)`,
  };

  const renderProgressBar = (
    percentage: number,
    color: string = dominantTheme,
  ) => {
    const clamped = Math.min(100, Math.max(0, percentage));
    return (
      <div className="progress_bar-main_wrapper">
        <div
          className="progress_bar-progress_color"
          style={{
            width: `${clamped}%`,
            background: `radial-gradient(circle at 30% 30%, ${color}, ${color}88)`,
            boxShadow: `0 0 10px ${color}44`,
          }}
        >
          <div className="progress_bar-progress_effect" />
        </div>
      </div>
    );
  };

  return (
    <div
      style={
        {
          "--dominant-theme": dominantTheme,
          minHeight: "100vh",
        } as React.CSSProperties
      }
    >
      {/* HERO */}
      <div className="home-container">
        {shouldShowImage ? (
          <img
            src={imageUrl}
            alt={`${dominantAgent?.displayName || "Agent"} Mindscape art – ZZZ Damage Calculator`}
            className="home-background-img"
            onError={() => setImageError(true)}
            fetchPriority="high"
          />
        ) : (
          <div
            className="home-background"
            style={{ backgroundColor: "#0a0a0a" }}
          />
        )}
        <div className="home-overlay" />
        <div className="home-content">
          {/* ⭐ H1 real, crawlable, invisible (SEO) */}
          <h1 className="sr-only">
            ZZZ Damage Calculator – Zenless Zone Zero Damage & Build Manager
          </h1>

          <div className="home-title" aria-label="Z-TUNNER">
            <TypingAnimation
              key="title"
              text="Z-TUNNER"
              speed={175}
              onComplete={onTitleComplete}
            />
            {!showSubtitle && (
              <span className="home-cursor" aria-hidden="true" />
            )}
          </div>
          {showSubtitle && (
            <p
              className="home-subtitle"
              aria-label="ZZZ Damage Calculator & Build Manager"
            >
              <TypingAnimation
                key="subtitle"
                text="ZZZ Damage Calculator & Build Manager"
                speed={80}
                onComplete={onSubtitleComplete}
              />
              <span className="home-cursor" aria-hidden="true" />
            </p>
          )}
        </div>
      </div>

      <div className="home_content-main_wrapper">
        {/* BLOQUES DE CONTENIDO ADICIONAL */}
        <div className="agents-block home_content-header">
          <div className="agents-wrapper" style={dominantEmptyStyle}>
            <div>
              <h2 className="home_content-title_h1">
                Z-Tunner: Zenless Zone Zero Damage Calculator
              </h2>
              <div
                className="home_divider"
                style={{ backgroundColor: dominantTheme }}
              />
              <p className="home_content-text_h1">
                Z-Tunner is a{" "}
                <strong className="home_content-text_strong">
                  Zenless Zone Zero Damage Calculator
                </strong>{" "}
                designed for testing builds, comparing teams, and figuring out
                how different mechanics affect your damage. Set up your Agents,
                choose their W-Engines and Drive Discs, and configure the buffs
                provided by your team to recreate different combat scenarios.{" "}
                <strong className="home_content-text_strong">
                  Z-Tunner supports Skill DMG, Anomaly, Disorder and Vortex DMG,
                  Sharp and Maim DMG, and Luminize DMG
                </strong>
                , so you can test different setups without having to do all the
                math yourself. Everything you need to experiment with your
                builds is right here, on Z-Tunner.
              </p>
            </div>
          </div>
        </div>
        {/*<div className="agents-block important_notice">
          <div className="agents-wrapper" style={dominantEmptyStyle}>
            <div className="important_notice-msg">
              🚨 I'm still setting up this page, so if u happen to be here
              early, don't mind any temporarily disabled sections for now. I'll
              work on them soon! 😫
            </div>
            <div
              className="important_notice-msg"
              style={{ marginTop: "var(--padding-5px)" }}
            >
              🚨 The new Custom Base Stats functionality is an experimental
              feature and may still produce unexpected errors. I recommend using
              it with an empty build. ⚠️
            </div>
          </div>
        </div>*/}
        <div className="agents-block home_content-changelog">
          <div className="agents-wrapper" style={dominantEmptyStyle}>
            <div>
              <h2 className="home_content-title_h2">
                <span className="title_dot">⏺</span> Z-TUNNER Latest Updates
              </h2>
              <div
                className="home_divider"
                style={{ backgroundColor: dominantTheme }}
              />{" "}
              <div className="home_content_changelog_item">
                <span>v1.3.1 — Sunbringer & Robin</span>
                <h3>● Added - Sunbringer & Robin</h3>{" "}
                <p>
                  {" "}
                  Sunbringer and Robin are now available in Z-Tunner, including
                  both of their Signature W-Engines. This update also introduces
                  Genesis Flare, the new element added alongside
                  Sunbringer.{" "}
                </p>{" "}
                <h3>● Fixed - Maim DEF Shred</h3>{" "}
                <p>
                  {" "}
                  Fixed an issue where the Armorers-exclusive Maim DMG
                  Calculator failed to recognize and properly apply DEF Shred
                  bonuses granted by in-game toggles to damage
                  calculations.{" "}
                </p>{" "}
                <h3>● Updated - Minor UI Improvements</h3>{" "}
                <p>
                  {" "}
                  When Sunbringer is assigned to a slot in the Damage
                  Calculator, some icons now reflect the Sunbringer selected in
                  the skin selector from the Build Creator. Also adjusted some
                  colors and font sizes to improve readability.{" "}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="agents-block home_content-trailer">
          <div className="agents-wrapper" style={dominantEmptyStyle}>
            <div>
              <h2 className="home_content-title_h2">
                <span className="title_dot">⏺</span> ZZZ Latest Video
              </h2>
              <div
                className="home_divider"
                style={{ backgroundColor: dominantTheme }}
              />
              <LatestYouTubeVideo />
            </div>
          </div>
        </div>
        <div className="agents-block home_content-to_do_list">
          <div className="agents-wrapper" style={dominantEmptyStyle}>
            <div>
              <h2 className="home_content-title_h2">
                <span className="title_dot">⏺</span> Z-TUNNER UPCOMING FEATURES
              </h2>
              <div
                className="home_divider"
                style={{ backgroundColor: dominantTheme }}
              />
              <div className="home_content-features_grid">
                {" "}
                <div className="home_content-features_card">
                  <h3>🅾 Custom Rotations & DMG Spread Chart</h3>
                  <p>
                    Implement custom rotations that simulate an actual in-game
                    combat sequence to make build comparisons easier. Include a
                    damage chart to visualize how it is distributed across a
                    rotation, with a per-skill breakdown.
                  </p>
                  <div className="home_content-progress_bar">
                    {renderProgressBar(0)}
                    <span>0%</span>
                  </div>
                </div>
                <div className="home_content-features_card">
                  <h3>🅾 Daze Calculator</h3>
                  <p>
                    Implement Daze and Impact calculations in the Damage
                    Calculator, and maybe support for other Stun-related
                    mechanics.
                  </p>
                  <div className="home_content-progress_bar">
                    {renderProgressBar(5)}
                    <span>5%</span>
                  </div>{" "}
                </div>{" "}
                <div className="home_content-features_card">
                  <h3>🅾 Abloom DMG Calculator</h3>
                  <p>
                    Implement Abloom DMG calculations in the Damage Calculator,
                    including its additional Anomaly-related DMG and other
                    multipliers/mechanics that interact with it.
                  </p>
                  <div className="home_content-progress_bar">
                    {renderProgressBar(95)}
                    <span>95% </span>
                  </div>{" "}
                </div>{" "}
              </div>
            </div>
          </div>
        </div>
        <div className="agents-block home_content-patch_overview">
          <div className="agents-wrapper" style={dominantEmptyStyle}>
            <div>
              <h2 className="home_content-title_h2">
                <span className="title_dot">⏺</span> Zenless Zone Zero: Version
                3.4 — The Finality of the Day
              </h2>

              <div
                className="home_divider"
                style={{ backgroundColor: dominantTheme }}
              />

              <div className="home_content-patch_main_grid">
                {/* New Agents */}
                <div className="home_content-single_card">
                  <h4>New Agents</h4>
                  <div className="home_content-card_section">
                    <div className="home_content-agent_image">
                      <div className="home_content-agent_icons">
                        <img
                          src="/resources/images/icons/attributes/Genesis Flare.png"
                          alt="Genesis Flare"
                          className="agent_a_icons"
                        />
                        <img
                          src="/resources/images/icons/specialties/Armorer.png"
                          alt="Armorer"
                          className="agent_a_icons"
                        />
                      </div>
                      <img
                        src="/resources/images/agents/other/sunbringer.png"
                        alt="Eldreda Sunbringer"
                        className="agent_a_img"
                      />
                    </div>
                    <p className="agent_a_name">Sunbringer</p>
                  </div>
                  <div className="home_content-card_section">
                    <div className="home_content-agent_image">
                      <div className="home_content-agent_icons">
                        <img
                          src="/resources/images/icons/attributes/Ether.png"
                          alt="Ether"
                          className="agent_b_icons"
                        />
                        <img
                          src="/resources/images/icons/specialties/Defense.png"
                          alt="Defense"
                          className="agent_b_icons"
                        />
                      </div>
                      <img
                        src="/resources/images/agents/other/robin.png"
                        alt="Robin"
                        className="agent_b_img"
                      />
                    </div>
                    <p className="agent_b_name">Robin</p>
                  </div>
                </div>
                {/* New W-Engines */}
                <div className="home_content-single_card more_space">
                  <h4 className="space_more">New W-Engines</h4>
                  <div className="home_content-card_section">
                    <div className="home_content-agent_image">
                      <div className="home_content-agent_icons">
                        <img
                          src="/resources/images/icons/specialties/Armorer.png"
                          alt="Armorer"
                          className="agent_a_icons"
                        />
                      </div>
                      <img
                        src="/resources/images/wengines/dragonfire_mirage.png"
                        alt="Dragonfire Mirage"
                        className="agent_a_img no_agent_icon"
                      />
                    </div>
                    <p className="agent_a_name">Dragonfire Mirage</p>
                  </div>
                  <div className="home_content-card_section">
                    <div className="home_content-agent_image">
                      <div className="home_content-agent_icons">
                        <img
                          src="/resources/images/icons/specialties/Attack.png"
                          alt="Attack"
                          className="agent_b_icons"
                        />
                      </div>
                      <img
                        src="/resources/images/wengines/iridescent_starsong.png"
                        alt="Iridescent Starsong"
                        className="agent_b_img no_agent_icon"
                      />
                    </div>
                    <p className="agent_b_name">Iridescent Starsong</p>
                  </div>
                </div>
                {/* New Disc Sets */}
                <div className="home_content-single_card">
                  <h4>New Disc Sets</h4>
                  <div className="home_content-card_section order_2">
                    <div className="home_content-agent_image">
                      <img
                        src="/resources/images/sets/monument_of_the_star.png"
                        alt="Monument of the Star"
                        className="no_agent_img  no_agent_icon"
                      />
                    </div>
                    <p className="no_agent_name">Monument of the Star</p>
                  </div>

                  <div className="home_content-card_section order_3">
                    <div className="home_content-agent_image">
                      <img
                        src="/resources/images/sets/bloodwing_nocturne.png"
                        alt="Bloodwing Nocturne"
                        className="no_agent_img  no_agent_icon"
                      />
                    </div>
                    <p className="no_agent_name">Bloodwing Nocturne</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="agents-block home_content-footer">
          <div className="main_footer-footer_block" style={dominantEmptyStyle}>
            <Footer theme={dominantTheme} linkVariant="manager" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
