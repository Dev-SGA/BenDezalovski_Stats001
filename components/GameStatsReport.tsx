"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AthleteProfileCard } from "@/components/AthleteProfileCard";
import { ExportPdfButton } from "@/components/ExportPdfButton";
import { ClipAnchor, ClipLegendLabel, ClipMetricTitle } from "@/components/ClipUi";
import { CountLine } from "@/components/CountLine";
import { VideoLinksProvider } from "@/components/VideoLinksContext";
import { MetricFlow } from "@/components/MetricFlow";
import { ProgressView } from "@/components/ProgressView";
import { SgaBrand } from "@/components/SgaBrand";
import { SgaCornerBrand } from "@/components/SgaCornerBrand";
import { TopicsBoard, type Topic } from "@/components/TopicsBoard";
import { BRAND } from "@/lib/brand";
import {
  boxDefendingClip,
  carriesClip,
  clipUrl,
  connectionTotal,
  formatCount,
  perGameMatch,
  projectedMatch,
  seasonMatch,
  toGameStats,
  type MatchStats,
  type StatsReport,
} from "@/lib/stats";

type GameStatsReportProps = {
  report: StatsReport;
};

type BarTone = "accent" | "positive" | "negative" | "muted" | "warn";

function percent(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

function SplitMeter({
  title,
  primary,
  secondary,
  primaryLabel,
  secondaryLabel,
  primaryTone,
  secondaryTone,
  headline,
  primaryHref,
  secondaryHref,
  games,
  countUnit,
}: {
  title: string;
  primary: number;
  secondary: number;
  primaryLabel: string;
  secondaryLabel: string;
  primaryTone: BarTone;
  secondaryTone: BarTone;
  headline: string;
  primaryHref?: string;
  secondaryHref?: string;
  games?: number;
  countUnit?: string;
}) {
  const total = primary + secondary;
  const primaryPct = percent(primary, total);

  return (
    <div className="metric-card">
      <h3 className="metric-card__title">{title}</h3>
      {games && countUnit ? <CountLine value={total} unit={countUnit} className="metric-card__count-line--meter" /> : null}
      <p className="metric-card__headline">{headline}</p>
      <div className="meter" role="img" aria-label={`${primaryLabel}: ${primary}. ${secondaryLabel}: ${secondary}.`}>
        <span className={`meter__seg meter__seg--${primaryTone}`} style={{ width: `${primaryPct}%` }} />
        <span className={`meter__seg meter__seg--${secondaryTone}`} style={{ width: `${100 - primaryPct}%` }} />
      </div>
      <ul className="legend">
        <li>
          <span className={`legend__dot legend__dot--${primaryTone}`} />
          <ClipLegendLabel label={primaryLabel} href={primaryHref} />
          {primaryHref ? (
            <ClipAnchor href={primaryHref} className="legend__clip-stat" ariaLabel={`Open video: ${primaryLabel}`}>
              {formatCount(primary)} · {primaryPct}%
            </ClipAnchor>
          ) : (
            <strong>
              {formatCount(primary)} · {primaryPct}%
            </strong>
          )}
        </li>
        <li>
          <span className={`legend__dot legend__dot--${secondaryTone}`} />
          <ClipLegendLabel label={secondaryLabel} href={secondaryHref} />
          {secondaryHref ? (
            <ClipAnchor href={secondaryHref} className="legend__clip-stat" ariaLabel={`Open video: ${secondaryLabel}`}>
              {formatCount(secondary)} · {percent(secondary, total)}%
            </ClipAnchor>
          ) : (
            <strong>
              {formatCount(secondary)} · {percent(secondary, total)}%
            </strong>
          )}
        </li>
      </ul>
    </div>
  );
}

function BigStat({
  value,
  caption,
  tone,
  href,
  label,
}: {
  value: string;
  caption: string;
  tone: "positive" | "warn";
  href?: string;
  label?: string;
}) {
  return (
    <div className={`big-stat big-stat--${tone}`}>
      {href ? (
        <ClipAnchor href={href} className="big-stat__value clip-link--value" ariaLabel={`Open video: ${label ?? caption}`}>
          {value}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/play-icon.png" alt="" className="play-icon big-stat__play" width={22} height={22} />
        </ClipAnchor>
      ) : (
        <span className="big-stat__value">{value}</span>
      )}
      <p className="big-stat__caption">{caption}</p>
    </div>
  );
}

type SeasonMode = "total" | "perGame";

function SeasonModeToggle({ mode, onChange }: { mode: SeasonMode; onChange: (mode: SeasonMode) => void }) {
  const items: { id: SeasonMode; label: string }[] = [
    { id: "total", label: "Total" },
    { id: "perGame", label: "Per game" },
  ];

  return (
    <div className="match-nav__pills season-mode" role="group" aria-label="Season numbers">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`match-nav__pill${item.id === mode ? " is-active" : ""}`}
          aria-pressed={item.id === mode}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function MatchSwitcher({
  matches,
  activeId,
  onChange,
  children,
}: {
  matches: MatchStats[];
  activeId: string;
  onChange: (id: string) => void;
  children?: React.ReactNode;
}) {
  const pillsRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  useEffect(() => {
    const el = pillsRef.current;
    if (!el) return;
    const update = () => {
      setCanScrollBack(el.scrollLeft > 1);
      setCanScrollForward(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [matches.length]);

  useEffect(() => {
    const el = pillsRef.current;
    const active = el?.querySelector<HTMLElement>(".match-nav__pill.is-active");
    if (!el || !active) return;
    const box = el.getBoundingClientRect();
    const pill = active.getBoundingClientRect();
    if (pill.left < box.left + 24) el.scrollBy({ left: pill.left - box.left - 24 });
    else if (pill.right > box.right - 24) el.scrollBy({ left: pill.right - box.right + 24 });
  }, [activeId]);

  const scrollBy = (direction: number) => {
    const el = pillsRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const groups = matches.reduce<{ event?: string; items: MatchStats[] }[]>((acc, match) => {
    const last = acc[acc.length - 1];
    if (last && match.event && last.event === match.event) last.items.push(match);
    else acc.push({ event: match.event, items: [match] });
    return acc;
  }, []);
  const renderPill = (match: MatchStats) => (
    <button
      key={match.id}
      type="button"
      className={`match-nav__pill${match.id === activeId ? " is-active" : ""}`}
      aria-pressed={match.id === activeId}
      onClick={() => onChange(match.id)}
    >
      {match.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={match.logo} alt="" className="club-logo club-logo--pill" />
      ) : null}
      {match.shortLabel}
    </button>
  );

  return (
    <div className="match-nav">
      <div className="match-nav__session" role="group" aria-label="Matches">
        <button
          type="button"
          className="match-nav__arrow"
          onClick={() => scrollBy(-1)}
          disabled={!canScrollBack}
          aria-label="Scroll matches back"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <div
          className={`match-nav__pills${canScrollBack ? " can-back" : ""}${canScrollForward ? " can-forward" : ""}`}
          ref={pillsRef}
        >
          {groups.map((group) =>
            group.event ? (
              <span key={group.items[0].id} className="match-nav__event" role="group" aria-label={`${group.event} matches`}>
                <span className="match-nav__event-tag">{group.event}</span>
                {group.items.map(renderPill)}
              </span>
            ) : (
              group.items.map(renderPill)
            ),
          )}
        </div>
        <button
          type="button"
          className="match-nav__arrow"
          onClick={() => scrollBy(1)}
          disabled={!canScrollForward}
          aria-label="Scroll matches forward"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
      {children}
    </div>
  );
}

function buildTopics(match: MatchStats): Topic[] {
  const { carries, offensiveDuels, connections, boxDefending, defensiveActions } = match;
  const games = match.kind === "season" ? match.games : undefined;
  const isSeason = Boolean(games && games > 0);
  const seasonCaption = (what: string) =>
    match.perGame ? `Average ${what} per game` : `Total ${what} across recorded matches`;

  const carryClip = isSeason ? undefined : carriesClip(match);
  const boxClip = isSeason ? undefined : boxDefendingClip(match);
  const wrongPassClip = isSeason ? undefined : clipUrl(match.videos, "Inaccurate Passes", "Inaccurate Pass", "Wrong Pass", "Wrong passes");
  /** Lost carries have their own clip; older matches used the inaccurate-passes clip there. */
  const carryLostClip = isSeason
    ? undefined
    : clipUrl(match.videos, "Progressive Carries Lost", "Carries Lost", "Lost Carries") ?? wrongPassClip;
  const defensiveClip = isSeason ? undefined : clipUrl(match.videos, "Defensive Actions", "Defensive Action");
  const outOfPositionClip = isSeason
    ? undefined
    : clipUrl(match.videos, "Out of Position", "Box defending out of position");

  const carryPositiveRate = percent(carries.good, carries.total);
  const passTotal = connectionTotal(connections);
  const boxTotal = boxDefending.good + boxDefending.bad;
  const sortedConnections = [...connections.positions].sort((a, b) => b.actions - a.actions);
  const maxConnection = sortedConnections[0]?.actions ?? 0;
  const connectedPasses = sortedConnections.reduce((sum, position) => sum + position.actions, 0);
  const wrongs = connections.wrongs ?? 0;
  const accurate = Math.max(passTotal - wrongs, 0);

  const topics: Topic[] = [
    {
      id: "carries",
      title: "Progressive Carries",
      phase: "build-up",
      content: (
        <>
          <MetricFlow
            items={[
              <div key="carries" className="metric-card metric-card--hero">
                <ClipMetricTitle label="Progressive carries" href={carryClip} />
                {games ? (
                  <CountLine value={carries.total} unit="carries" size="hero" />
                ) : carryClip ? (
                  <ClipAnchor href={carryClip} className="metric-card__value clip-link--value" ariaLabel="Open video: Progressive carries">
                    {formatCount(carries.total)}
                  </ClipAnchor>
                ) : (
                  <span className="metric-card__value">{formatCount(carries.total)}</span>
                )}
                <p className="metric-card__caption">
                  {isSeason ? seasonCaption("progressive carries") : "Carries that moved the ball significantly toward goal"}
                </p>
              </div>,
              <SplitMeter
                key="outcome"
                title="Carry outcome"
                headline={`${formatCount(carries.good)} of ${formatCount(carries.total)} · ${carryPositiveRate}%`}
                primary={carries.good}
                secondary={carries.bad}
                primaryLabel="Find Advantage"
                secondaryLabel="Inaccurate Passes"
                primaryTone="positive"
                secondaryTone="warn"
                secondaryHref={carryLostClip}
                games={games}
                countUnit="carries"
              />,
              ...(offensiveDuels && offensiveDuels.won + offensiveDuels.lost > 0
                ? [
                    <SplitMeter
                      key="duels"
                      title="Offensive duels"
                      headline={`${percent(offensiveDuels.won, offensiveDuels.won + offensiveDuels.lost)}% win rate`}
                      primary={offensiveDuels.won}
                      secondary={offensiveDuels.lost}
                      primaryLabel="Won"
                      secondaryLabel="Lost"
                      primaryTone="positive"
                      secondaryTone="warn"
                      games={games}
                      countUnit="offensive duels"
                    />,
                  ]
                : []),
            ]}
          />
        </>
      ),
    },
    {
      id: "connections",
      title: "Passes & Connections",
      phase: "build-up",
      content: (
        <div className="conn-layout">
          <div className="metric-card metric-card--hero conn-hero">
            <h3 className="metric-card__title">Passes</h3>
            {games ? (
              <CountLine value={passTotal} unit="passes" size="hero" />
            ) : (
              <span className="metric-card__value">{formatCount(passTotal)}</span>
            )}
            <p className="metric-card__caption">
              {isSeason ? seasonCaption("passes") : "Total passes in the match"}
            </p>
            {wrongs > 0 ? (
              <div className="conn-hero__accuracy">
                <p className="conn-hero__headline">
                  {percent(accurate, passTotal)}% <span>accurate</span>
                </p>
                <div
                  className="meter"
                  role="img"
                  aria-label={`Accurate: ${formatCount(accurate)}. Inaccurate: ${formatCount(wrongs)}.`}
                >
                  <span className="meter__seg meter__seg--positive" style={{ width: `${percent(accurate, passTotal)}%` }} />
                  <span className="meter__seg meter__seg--warn" style={{ width: `${100 - percent(accurate, passTotal)}%` }} />
                </div>
                <ul className="legend">
                  <li>
                    <span className="legend__dot legend__dot--positive" />
                    <span>Accurate</span>
                    <strong>
                      {formatCount(accurate)} · {percent(accurate, passTotal)}%
                    </strong>
                  </li>
                  <li>
                    <span className="legend__dot legend__dot--warn" />
                    <ClipLegendLabel label="Inaccurate" href={wrongPassClip} />
                    {wrongPassClip ? (
                      <ClipAnchor href={wrongPassClip} className="legend__clip-stat" ariaLabel="Open video: Inaccurate passes">
                        {formatCount(wrongs)} · {percent(wrongs, passTotal)}%
                      </ClipAnchor>
                    ) : (
                      <strong>
                        {formatCount(wrongs)} · {percent(wrongs, passTotal)}%
                      </strong>
                    )}
                  </li>
                </ul>
              </div>
            ) : null}
          </div>
          <div className="metric-card conn-board">
            <div className="conn-board__head">
              <h3 className="metric-card__title">Connections</h3>
              <span className="conn-board__sub">
                {Math.round(connectedPasses * 10) === Math.round(passTotal * 10)
                  ? "By receiver position"
                  : `${formatCount(connectedPasses)} of ${formatCount(passTotal)} passes · by receiver`}
              </span>
            </div>
            <ol className="conn-list">
              {sortedConnections.map((position, index) => {
                const top = position.actions === maxConnection && maxConnection > 0;
                return (
                  <li key={position.id} className={`conn-row${top ? " conn-row--top" : ""}`}>
                    <span className="conn-row__rank">{index + 1}</span>
                    <span className="conn-row__pos">{position.id}</span>
                    <span className="conn-row__track" aria-hidden="true">
                      <span
                        className="conn-row__fill"
                        style={{ width: `${maxConnection > 0 ? (position.actions / maxConnection) * 100 : 0}%` }}
                      />
                    </span>
                    <span className="conn-row__value">{formatCount(position.actions)}</span>
                    <span className="conn-row__pct">{percent(position.actions, passTotal)}%</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: "positioning",
      title: "Box Defending",
      phase: "defensive",
      content: (
        <>
          <div className="metric-card metric-card--hero">
            <ClipMetricTitle label="Box-defending situations" href={boxClip} />
            {games ? (
              <CountLine value={boxTotal} unit="situations" size="hero" />
            ) : boxClip ? (
              <ClipAnchor href={boxClip} className="metric-card__value clip-link--value" ariaLabel="Open video: Box defending">
                {formatCount(boxTotal)}
              </ClipAnchor>
            ) : (
              <span className="metric-card__value">{formatCount(boxTotal)}</span>
            )}
            <p className="metric-card__caption">
              {isSeason ? seasonCaption("box-defending situations") : "Total situations while defending the box"}
            </p>
          </div>
          <SplitMeter
            title="Positioning"
            headline={`${formatCount(boxDefending.good)} of ${formatCount(boxTotal)} · ${percent(boxDefending.good, boxTotal)}%`}
            primary={boxDefending.good}
            secondary={boxDefending.bad}
            primaryLabel="In Position"
            secondaryLabel="Out of Position"
            primaryTone="positive"
            secondaryTone="warn"
            secondaryHref={outOfPositionClip}
            games={games}
            countUnit="situations"
          />
        </>
      ),
    },
  ];

  if (defensiveActions && defensiveActions.successful > 0) {
    topics.push({
      id: "defensive",
      title: "Defensive Actions",
      phase: "defensive",
      content: (
        <BigStat
          value={formatCount(defensiveActions.successful)}
          caption={isSeason ? seasonCaption("successful defensive actions") : "Successful defensive actions in the match"}
          tone="positive"
          href={defensiveClip}
          label="Defensive actions"
        />
      ),
    });
  }

  return topics;
}

export function GameStatsReport({ report }: GameStatsReportProps) {
  const { player, meta, matches } = report;
  const [tab, setTab] = useState<"match" | "season" | "fest" | "progress">("match");
  const [seasonMode, setSeasonMode] = useState<SeasonMode>("total");
  const season = useMemo(() => {
    const base = seasonMatch(matches);
    return seasonMode === "perGame" ? perGameMatch(base) : base;
  }, [matches, seasonMode]);
  const festMatches = useMemo(() => matches.filter((item) => item.event === "Fest"), [matches]);
  const fest = useMemo(() => {
    if (festMatches.length === 0) return null;
    const base = { ...seasonMatch(festMatches), id: "fest", label: "Fest totals", shortLabel: "Fest" };
    return seasonMode === "perGame" ? perGameMatch(base) : base;
  }, [festMatches, seasonMode]);
  const initialMatchId = matches[matches.length - 1]?.id ?? "";
  const [matchId, setMatchId] = useState(initialMatchId);
  const match = matches.find((item) => item.id === matchId) ?? matches[0];
  const [projected, setProjected] = useState(false);
  useEffect(() => setProjected(Boolean(match.minutes && match.minutes < 90)), [match.id, match.minutes]);
  const displayMatch = match.minutes && match.minutes < 90 && projected ? projectedMatch(match) : match;
  const activeStats = tab === "season" ? season : tab === "fest" && fest ? fest : displayMatch;
  /** The PDF always uses the real numbers, never the 90-minute projection. */
  const exportSource = tab === "match" ? match : activeStats;
  const exportStats = useMemo(() => toGameStats(report, exportSource), [report, exportSource]);
  const topics = useMemo(() => buildTopics(activeStats), [activeStats]);
  const headerLogo = tab === "match" ? match.logo : "";
  const headerLabel =
    tab === "progress"
      ? "Progress across matches"
      : tab === "season"
        ? "Season totals"
        : tab === "fest"
          ? `Fest · ${festMatches.length} ${festMatches.length === 1 ? "match" : "matches"}`
          : match.label;

  return (
    <VideoLinksProvider
      key={`${tab}-${activeStats.id}`}
      initialCarriesVideoLink={activeStats.carries.videoLink ?? ""}
      initialPositioningLink={activeStats.boxDefending.videoLink ?? ""}
    >
      <SgaCornerBrand />

      <div className="shell">
        <header className="report-header">
          <SgaBrand />
          <div className="report-header__intro">
            <p className="report-header__eyebrow">{BRAND.legal}</p>
            <h1 className="report-header__title">{meta.title}</h1>
            <p className="report-header__meta">
              {headerLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={headerLogo} alt="" className="club-logo club-logo--meta" />
              ) : null}
              {headerLabel}
            </p>
          </div>
        </header>

        <div className="report-grid">
          <AthleteProfileCard
            name={player.name}
            club={player.club}
            clubLogo={player.clubLogo}
            photoSrc={player.photo}
          >
            <ExportPdfButton stats={exportStats} />
          </AthleteProfileCard>

          <main className="report-main">
            <div className="view-panel">
              <div className="match-nav__pills view-tabs" role="tablist" aria-label="Report view">
                {(
                  [
                    { id: "match", label: "Match" },
                    { id: "season", label: "Season" },
                    ...(fest ? [{ id: "fest", label: "Fest" } as const] : []),
                    { id: "progress", label: "Progress" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    className={`match-nav__pill${tab === item.id ? " is-active" : ""}${item.id === "fest" ? " match-nav__pill--fest" : ""}`}
                    onClick={() => setTab(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {tab === "progress" ? (
                <ProgressView matches={matches} />
              ) : tab === "fest" && fest ? (
                <>
                  <div className="fest-banner">
                    <span className="fest-banner__label">
                      Fest · {festMatches.length} {festMatches.length === 1 ? "match" : "matches combined"}
                    </span>
                    <span className="fest-banner__logos">
                      {festMatches.map((item) => (
                        <span key={item.id} className="fest-banner__team">
                          {item.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.logo} alt="" className="club-logo" />
                          ) : null}
                          {item.shortLabel}
                          {item.minutes && item.minutes < 90 ? ` · ${item.minutes}'` : ""}
                        </span>
                      ))}
                    </span>
                  </div>
                  <div className="match-nav match-nav--season">
                    <SeasonModeToggle mode={seasonMode} onChange={setSeasonMode} />
                  </div>
                  <TopicsBoard topics={topics} heading="Fest breakdown" />
                </>
              ) : tab === "season" ? (
                <>
                  <div className="match-nav match-nav--season">
                    <SeasonModeToggle mode={seasonMode} onChange={setSeasonMode} />
                  </div>
                  <TopicsBoard topics={topics} heading="Season breakdown" />
                </>
              ) : (
                <>
                  <MatchSwitcher matches={matches} activeId={match.id} onChange={setMatchId} />
                  <TopicsBoard
                    topics={topics}
                    minutes={match.minutes}
                    projected={projected}
                    onProjectedChange={setProjected}
                  />
                </>
              )}
            </div>
          </main>
        </div>

        <footer className="footer">
          <p className="footer__slogan">{BRAND.slogan}</p>
          <p className="footer__rights">All rights reserved.</p>
        </footer>
      </div>
    </VideoLinksProvider>
  );
}
