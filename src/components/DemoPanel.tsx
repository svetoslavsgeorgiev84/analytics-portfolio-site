import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { DemoPanelCopy, Locale } from '../content';
import { IconChevronDown, IconRotateCcw } from './Icons';
import {
  DEMO_DATA,
  DEMO_GROUPS,
  DEMO_LINES,
  computeDemoSummary,
  filterDemoData,
  type DemoFilter,
  type DemoGroup,
  type DemoLine,
  type DemoPeriod,
  type DemoSubPeriod,
  type SubPeriodStat,
} from '../data/demoData';

interface DemoPanelProps {
  copy: DemoPanelCopy;
  locale: Locale;
}

const DEFAULT_FILTER: DemoFilter = {
  period: 'ALL',
  group: 'ALL',
  line: 'ALL',
};

const CHART_WIDTH = 560;
const CHART_HEIGHT = 200;
const PLOT_LEFT = 50;
const PLOT_RIGHT = 542;
const PLOT_TOP = 18;
const PLOT_BOTTOM = 164;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;

function formatSignedPct(value: number, formatter: Intl.NumberFormat): string {
  const formatted = formatter.format(Math.abs(value));
  if (value > 0) return `+${formatted}%`;
  if (value < 0) return `-${formatted}%`;
  return `${formatter.format(0)}%`;
}

function getSubPeriodVariance(stat: SubPeriodStat): number {
  if (stat.weightedTarget <= 0) return 0;
  return Math.round(((stat.weightedRate - stat.weightedTarget) / stat.weightedTarget) * 1000) / 10;
}

export function DemoPanel({ copy, locale }: DemoPanelProps) {
  const [filter, setFilter] = useState<DemoFilter>(DEFAULT_FILTER);
  const [activeSubPeriod, setActiveSubPeriod] = useState<DemoSubPeriod | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTableOpen, setIsTableOpen] = useState(false);

  const expandBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasExpandedRef = useRef(false);

  const intlLocale = locale === 'bg' ? 'bg-BG' : 'en-US';
  const intFmt = useMemo(
    () => new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 }),
    [intlLocale],
  );
  const dec1Fmt = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [intlLocale],
  );

  const filteredRecords = useMemo(
    () => filterDemoData(DEMO_DATA, filter),
    [filter],
  );
  const summary = useMemo(
    () => computeDemoSummary(filteredRecords),
    [filteredRecords],
  );

  const isDefaultFilter =
    filter.period === 'ALL' &&
    filter.group === 'ALL' &&
    filter.line === 'ALL';

  useEffect(() => {
    if (!isExpanded) {
      if (wasExpandedRef.current) {
        wasExpandedRef.current = false;
        expandBtnRef.current?.focus();
      }
      return;
    }

    wasExpandedRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsExpanded(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded]);

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setIsExpanded(false);
    }
  };

  const handlePeriodChange = (value: string) => {
    setFilter((prev) => ({
      ...prev,
      period: value as 'ALL' | DemoPeriod,
    }));
  };

  const handleGroupChange = (value: string) => {
    setFilter((prev) => ({
      ...prev,
      group: value as 'ALL' | DemoGroup,
    }));
  };

  const handleLineChange = (value: string) => {
    setFilter((prev) => ({
      ...prev,
      line: value as 'ALL' | DemoLine,
    }));
  };

  const handleReset = () => {
    setFilter(DEFAULT_FILTER);
  };

  // Column chart scaling
  const rawChartMax = summary.bySubPeriod.reduce(
    (max, item) => Math.max(max, item.weightedRate, item.weightedTarget),
    0,
  );
  const chartMax =
    rawChartMax > 0 ? Math.ceil((rawChartMax * 1.12) / 500) * 500 : 2500;
  const slotWidth = PLOT_WIDTH / summary.bySubPeriod.length;
  const barWidth = Math.min(44, slotWidth * 0.56);

  const yForValue = (val: number) =>
    PLOT_BOTTOM - (Math.max(0, val) / chartMax) * PLOT_HEIGHT;

  const yTicks = [0, chartMax / 2, chartMax];

  const activeStat = activeSubPeriod
    ? summary.bySubPeriod.find((item) => item.subPeriod === activeSubPeriod) ??
      null
    : null;

  // Group horizontal bar scaling
  const rawGroupMax = summary.byGroup.reduce(
    (max, item) => Math.max(max, item.weightedRate, item.weightedTarget),
    0,
  );
  const groupMax = rawGroupMax > 0 ? rawGroupMax * 1.12 : 2500;

  const hasData = summary.totalCount > 0;

  const panelBody = (
    <div
      className={isExpanded ? 'dp-panel is-expanded' : 'dp-panel'}
      role={isExpanded ? 'dialog' : undefined}
      aria-modal={isExpanded ? true : undefined}
      aria-label={isExpanded ? copy.dialogAriaLabel : copy.panelTitle}
    >
      {/* Top bar */}
      <div className="dp-header">
        <div className="dp-header-title-wrap">
          <h3 className="dp-title">{copy.panelTitle}</h3>
          {isExpanded ? (
            <span className="dp-synthetic-tag">{copy.syntheticTag}</span>
          ) : null}
        </div>

        <button
          ref={isExpanded ? closeBtnRef : expandBtnRef}
          type="button"
          className="dp-expand-btn"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? copy.closeAriaLabel : copy.expandAriaLabel}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? copy.closeLabel : copy.expandLabel}
        </button>
      </div>

      {/* Filters */}
      <div
        className="dp-filters"
        role="region"
        aria-label={copy.filtersLabel}
      >
        <div className="dp-filter-controls">
          <label className="dp-field">
            <span className="dp-field-label">{copy.periodLabel}</span>
            <select
              className="dp-select"
              value={filter.period}
              onChange={(event) => handlePeriodChange(event.target.value)}
            >
              <option value="ALL">{copy.allOption}</option>
              <option value="A">{`${copy.periodPrefix} A`}</option>
              <option value="B">{`${copy.periodPrefix} B`}</option>
            </select>
          </label>

          <label className="dp-field">
            <span className="dp-field-label">{copy.groupLabel}</span>
            <select
              className="dp-select"
              value={filter.group}
              onChange={(event) => handleGroupChange(event.target.value)}
            >
              <option value="ALL">{copy.allOption}</option>
              {DEMO_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {`${copy.groupPrefix} ${group}`}
                </option>
              ))}
            </select>
          </label>

          <label className="dp-field">
            <span className="dp-field-label">{copy.lineLabel}</span>
            <select
              className="dp-select"
              value={filter.line}
              onChange={(event) => handleLineChange(event.target.value)}
            >
              <option value="ALL">{copy.allOption}</option>
              {DEMO_LINES.map((line) => (
                <option key={line} value={line}>
                  {`${copy.linePrefix} ${line}`}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="dp-reset-btn"
            disabled={isDefaultFilter}
            onClick={handleReset}
          >
            <IconRotateCcw size={14} />
            {copy.resetFilters}
          </button>
        </div>

        <p className="dp-count" aria-live="polite">
          {copy.countPrefix}{' '}
          <strong>{intFmt.format(summary.totalCount)}</strong>{' '}
          {copy.countSeparator} {intFmt.format(DEMO_DATA.length)}{' '}
          {copy.countSuffix}
        </p>
      </div>

      {/* KPI cards */}
      <div className="dp-kpi-grid">
        <div className="dp-kpi-card">
          <span className="dp-kpi-label">{copy.kpi.volumeLabel}</span>
          <span className="dp-kpi-value">
            {intFmt.format(summary.totalUnits)}
          </span>
          <span className="dp-kpi-meta">{copy.kpi.volumeUnit}</span>
        </div>

        <div className="dp-kpi-card">
          <span className="dp-kpi-label">{copy.kpi.rateLabel}</span>
          <span className="dp-kpi-value">
            {intFmt.format(summary.weightedRate)}{' '}
            <span className="dp-kpi-unit">{copy.kpi.rateUnit}</span>
          </span>
          <span
            className={
              !hasData
                ? 'dp-kpi-meta'
                : summary.variancePct >= 0
                  ? 'dp-kpi-meta dp-meta-ok'
                  : 'dp-kpi-meta dp-meta-warn'
            }
          >
            {hasData
              ? `${formatSignedPct(summary.variancePct, dec1Fmt)} ${copy.kpi.targetLabel}`
              : '—'}
          </span>
        </div>

        <div className="dp-kpi-card">
          <span className="dp-kpi-label">{copy.kpi.setupLabel}</span>
          <span className="dp-kpi-value">
            {`${dec1Fmt.format(summary.setupSharePct)}%`}
          </span>
          <span className="dp-kpi-meta">
            {`${copy.kpi.runHoursLabel} ${dec1Fmt.format(summary.totalRunHours)} ${copy.kpi.hoursUnit} · ${copy.kpi.setupHoursLabel} ${dec1Fmt.format(summary.totalSetupHours)} ${copy.kpi.hoursUnit}`}
          </span>
        </div>
      </div>

      {!hasData ? (
        <div className="dp-empty" role="status">
          {copy.emptyState}
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="dp-charts-grid">
            {/* Inline SVG column chart (P1-P6) */}
            <section className="dp-chart-card">
              <div className="dp-chart-head">
                <h4 className="dp-chart-title">{copy.subPeriodChart.title}</h4>
                <div className="dp-legend">
                  <span className="dp-legend-item">
                    <span className="dp-swatch dp-swatch-a" aria-hidden="true" />
                    {copy.subPeriodChart.periodALegend}
                  </span>
                  <span className="dp-legend-item">
                    <span className="dp-swatch dp-swatch-b" aria-hidden="true" />
                    {copy.subPeriodChart.periodBLegend}
                  </span>
                  <span className="dp-legend-item">
                    <span className="dp-swatch-line" aria-hidden="true" />
                    {copy.subPeriodChart.targetLegend}
                  </span>
                </div>
              </div>

              <svg
                className="dp-svg"
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                role="img"
                aria-label={copy.subPeriodChart.ariaLabel}
                onMouseLeave={() => setActiveSubPeriod(null)}
              >
                {yTicks.map((tick) => {
                  const y = yForValue(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={PLOT_LEFT}
                        y1={y}
                        x2={PLOT_RIGHT}
                        y2={y}
                        className={tick === 0 ? 'dp-axis-base' : 'dp-gridline'}
                      />
                      <text
                        x={PLOT_LEFT - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="dp-axis-label"
                      >
                        {intFmt.format(tick)}
                      </text>
                    </g>
                  );
                })}

                {summary.bySubPeriod.map((stat, index) => {
                  const slotX = PLOT_LEFT + index * slotWidth;
                  const centerX = slotX + slotWidth / 2;
                  const barX = centerX - barWidth / 2;
                  const isActive = activeSubPeriod === stat.subPeriod;
                  const barY = yForValue(stat.weightedRate);
                  const barHeight = Math.max(0, PLOT_BOTTOM - barY);
                  const targetY = yForValue(stat.weightedTarget);
                  const variancePct = getSubPeriodVariance(stat);

                  const slotLabel =
                    stat.count > 0
                      ? `${stat.subPeriod} (${copy.periodPrefix} ${stat.period}): ${copy.subPeriodChart.rateLabel} ${intFmt.format(stat.weightedRate)}, ${copy.subPeriodChart.targetLabel} ${intFmt.format(stat.weightedTarget)}, ${formatSignedPct(variancePct, dec1Fmt)}, ${intFmt.format(stat.units)} ${copy.subPeriodChart.unitsLabel}`
                      : `${stat.subPeriod} (${copy.periodPrefix} ${stat.period}): 0 ${copy.subPeriodChart.batchesLabel}`;

                  return (
                    <g
                      key={stat.subPeriod}
                      className="dp-col-slot"
                      tabIndex={0}
                      role="button"
                      aria-label={slotLabel}
                      onMouseEnter={() => setActiveSubPeriod(stat.subPeriod)}
                      onFocus={() => setActiveSubPeriod(stat.subPeriod)}
                      onBlur={() => setActiveSubPeriod(null)}
                      onClick={() =>
                        setActiveSubPeriod((prev) =>
                          prev === stat.subPeriod ? null : stat.subPeriod,
                        )
                      }
                    >
                      <rect
                        x={slotX + 2}
                        y={PLOT_TOP}
                        width={slotWidth - 4}
                        height={PLOT_HEIGHT + 24}
                        rx="4"
                        className={
                          isActive ? 'dp-slot-bg is-active' : 'dp-slot-bg'
                        }
                      />

                      {stat.count > 0 ? (
                        <>
                          <rect
                            x={barX}
                            y={barY}
                            width={barWidth}
                            height={barHeight}
                            rx="3"
                            className={
                              stat.period === 'B'
                                ? 'dp-bar dp-bar-b'
                                : 'dp-bar dp-bar-a'
                            }
                          />
                          <line
                            x1={barX - 7}
                            y1={targetY}
                            x2={barX + barWidth + 7}
                            y2={targetY}
                            className="dp-target-line"
                          />
                        </>
                      ) : null}

                      <text
                        x={centerX}
                        y={PLOT_BOTTOM + 16}
                        textAnchor="middle"
                        className={
                          isActive
                            ? 'dp-x-label is-active'
                            : 'dp-x-label'
                        }
                      >
                        {stat.subPeriod}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="dp-readout" aria-live="polite">
                {activeStat ? (
                  activeStat.count > 0 ? (
                    <>
                      <strong>{activeStat.subPeriod}</strong>
                      <span className="dp-readout-sep">·</span>
                      <span>{`${copy.periodPrefix} ${activeStat.period}`}</span>
                      <span className="dp-readout-sep">·</span>
                      <span>
                        {`${copy.subPeriodChart.rateLabel}: ${intFmt.format(activeStat.weightedRate)} ${copy.kpi.rateUnit}`}
                      </span>
                      <span className="dp-readout-sep">·</span>
                      <span>
                        {`${copy.subPeriodChart.targetLabel}: ${intFmt.format(activeStat.weightedTarget)} (${formatSignedPct(getSubPeriodVariance(activeStat), dec1Fmt)})`}
                      </span>
                      <span className="dp-readout-sep">·</span>
                      <span>
                        {`${intFmt.format(activeStat.units)} ${copy.subPeriodChart.unitsLabel}`}
                      </span>
                      <span className="dp-readout-sep">·</span>
                      <span>
                        {`${intFmt.format(activeStat.count)} ${copy.subPeriodChart.batchesLabel}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>{activeStat.subPeriod}</strong>
                      <span className="dp-readout-sep">·</span>
                      <span>
                        {`0 ${copy.subPeriodChart.batchesLabel}`}
                      </span>
                    </>
                  )
                ) : (
                  <span className="dp-readout-hint">
                    {copy.subPeriodChart.readoutHint}
                  </span>
                )}
              </div>
            </section>

            {/* HTML/CSS horizontal bars by group (A-C) */}
            <section
              className="dp-chart-card"
              aria-label={copy.groupChart.ariaLabel}
            >
              <div className="dp-chart-head">
                <h4 className="dp-chart-title">{copy.groupChart.title}</h4>
                <span className="dp-group-hint">
                  {copy.groupChart.targetLegend}
                </span>
              </div>

              <div className="dp-group-list">
                {summary.byGroup.map((group) => {
                  const ratePct =
                    group.count > 0
                      ? Math.min(100, (group.weightedRate / groupMax) * 100)
                      : 0;
                  const targetPct =
                    group.count > 0
                      ? Math.min(100, (group.weightedTarget / groupMax) * 100)
                      : 0;
                  const isOnOrAboveTarget =
                    group.weightedRate >= group.weightedTarget;

                  return (
                    <div key={group.group} className="dp-group-row">
                      <div className="dp-group-top">
                        <span className="dp-group-name">
                          {`${copy.groupPrefix} ${group.group}`}
                        </span>
                        <span className="dp-group-rate">
                          {group.count > 0
                            ? `${intFmt.format(group.weightedRate)} / ${intFmt.format(group.weightedTarget)} ${copy.groupChart.rateUnit}`
                            : '—'}
                        </span>
                      </div>

                      <div className="dp-track" aria-hidden="true">
                        <div
                          className={
                            group.count === 0
                              ? 'dp-track-fill'
                              : isOnOrAboveTarget
                                ? 'dp-track-fill is-ok'
                                : 'dp-track-fill is-below'
                          }
                          style={{ width: `${ratePct}%` }}
                        />
                        {group.count > 0 ? (
                          <span
                            className="dp-track-target"
                            style={{ left: `${targetPct}%` }}
                          />
                        ) : null}
                      </div>

                      <div className="dp-group-meta">
                        <span>
                          {`${copy.groupChart.volumeLabel}: ${intFmt.format(group.units)}`}
                        </span>
                        <span>
                          {`${copy.groupChart.setupLabel}: ${dec1Fmt.format(group.setupSharePct)}%`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Recent matching batches table (collapsed by default) */}
          <div className="dp-table-card">
            <button
              type="button"
              className="dp-table-toggle"
              aria-expanded={isTableOpen}
              aria-controls="dp-batches-table-wrap"
              onClick={() => setIsTableOpen((prev) => !prev)}
            >
              <span className="dp-chart-title">{copy.table.title}</span>
              <span
                className={
                  isTableOpen ? 'dp-table-chevron is-open' : 'dp-table-chevron'
                }
                aria-hidden="true"
              >
                <IconChevronDown size={14} />
              </span>
            </button>
            {isTableOpen ? (
              <div id="dp-batches-table-wrap" className="dp-table-wrap">
                <table className="dp-table">
                  <caption className="dp-sr-only">{copy.table.caption}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{copy.table.batch}</th>
                      <th scope="col">{copy.table.subPeriod}</th>
                      <th scope="col">{copy.table.group}</th>
                      <th scope="col">{copy.table.line}</th>
                      <th scope="col" className="dp-num">
                        {copy.table.units}
                      </th>
                      <th scope="col" className="dp-num">
                        {copy.table.setupMin}
                      </th>
                      <th scope="col" className="dp-num">
                        {copy.table.ratePerHour}
                      </th>
                      <th scope="col" className="dp-num">
                        {copy.table.status}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentRows.map((row) => (
                      <tr key={row.id}>
                        <td className="dp-mono">{row.id}</td>
                        <td className="dp-mono">{row.subPeriod}</td>
                        <td>{row.group}</td>
                        <td className="dp-mono">{row.line}</td>
                        <td className="dp-num">{intFmt.format(row.units)}</td>
                        <td className="dp-num">
                          {`${intFmt.format(Math.round(row.setupHours * 60))} ${copy.table.minutesUnit}`}
                        </td>
                        <td className="dp-num">
                          {intFmt.format(row.actualRate)}
                        </td>
                        <td className="dp-num">
                          <span
                            className={
                              row.isOnTarget
                                ? 'dp-status-tag is-ok'
                                : 'dp-status-tag is-warn'
                            }
                          >
                            {`${row.isOnTarget ? copy.table.onTarget : copy.table.review} (${formatSignedPct(row.variancePct, dec1Fmt)})`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );

  if (isExpanded) {
    return (
      <div className="dp-backdrop" onClick={handleBackdropClick}>
        {panelBody}
      </div>
    );
  }

  return panelBody;
}
