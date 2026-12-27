import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { DemoPanelCopy, Locale } from '../content';
import { createDemoFormatters, NOT_APPLICABLE } from '../demoFormat';
import { IconChevronDown, IconRotateCcw } from './Icons';
import {
  DEMO_DATA,
  DEMO_GROUPS,
  DEMO_LINES,
  MIN_ACCEPTABLE_RATE_RATIO,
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

export function DemoPanel({ copy, locale }: DemoPanelProps) {
  const [filter, setFilter] = useState<DemoFilter>(DEFAULT_FILTER);
  const [activeSubPeriod, setActiveSubPeriod] = useState<DemoSubPeriod | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTableOpen, setIsTableOpen] = useState(false);

  const expandBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasExpandedRef = useRef(false);

  const format = useMemo(() => createDemoFormatters(locale), [locale]);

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
    const period = value as 'ALL' | DemoPeriod;
    setFilter((prev) => ({ ...prev, period }));
    if (period !== 'ALL') {
      setActiveSubPeriod((current) => summary.bySubPeriod.some(
        (stat) => stat.subPeriod === current && stat.period === period,
      ) ? current : null);
    }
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
    setActiveSubPeriod(null);
  };

  const visibleSubPeriods = summary.bySubPeriod.filter(
    (stat) => filter.period === 'ALL' || stat.period === filter.period,
  );
  const visibleGroups = summary.byGroup.filter(
    (stat) => filter.group === 'ALL' || stat.group === filter.group,
  );

  // Column chart scaling
  const rawChartMax = visibleSubPeriods.reduce(
    (max, item) => Math.max(max, item.weightedRate ?? 0, item.weightedTarget ?? 0),
    0,
  );
  const paddedChartMax = Math.ceil((rawChartMax * 1.12) / 500) * 500;
  const chartMax = rawChartMax > 0
    ? (Number.isFinite(paddedChartMax) ? paddedChartMax : rawChartMax)
    : 2500;
  const slotWidth = PLOT_WIDTH / visibleSubPeriods.length;
  const barWidth = Math.min(44, slotWidth * 0.56);

  const yForValue = (val: number) =>
    PLOT_BOTTOM - (Math.max(0, val) / chartMax) * PLOT_HEIGHT;

  const yTicks = [0, chartMax / 2, chartMax];

  const activeStat = visibleSubPeriods.find((stat) => stat.subPeriod === activeSubPeriod);

  // Group horizontal bar scaling
  const rawGroupMax = visibleGroups.reduce(
    (max, item) => Math.max(max, item.weightedRate ?? 0, item.weightedTarget ?? 0),
    0,
  );
  const paddedGroupMax = rawGroupMax * 1.12;
  const groupMax = rawGroupMax > 0
    ? (Number.isFinite(paddedGroupMax) ? paddedGroupMax : rawGroupMax)
    : 2500;

  const hasData = summary.totalCount > 0;
  const hourDetail = (hours: number | null) => hours === null
    ? NOT_APPLICABLE
    : `${format.decimal(hours)} ${copy.kpi.hoursUnit}`;

  function subPeriodDetails(stat: SubPeriodStat): string[] {
    const period = `${copy.periodPrefix} ${stat.period}`;
    if (stat.count === 0) return [period, copy.noData];

    const rate = stat.weightedRate === null
      ? NOT_APPLICABLE
      : `${format.integer(stat.weightedRate)} ${copy.kpi.rateUnit}`;
    const target = format.integer(stat.weightedTarget);
    const variance = stat.variancePct === null ? '' : ` (${format.variance(stat.variancePct)})`;
    return [
      period,
      `${copy.subPeriodChart.rateLabel}: ${rate}`,
      `${copy.subPeriodChart.targetLabel}: ${target}${variance}`,
      stat.units === null
        ? NOT_APPLICABLE
        : `${format.integer(stat.units)} ${copy.subPeriodChart.unitsLabel}`,
      `${format.integer(stat.count)} ${copy.subPeriodChart.batchesLabel}`,
    ];
  }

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
            disabled={isDefaultFilter && activeSubPeriod === null}
            onClick={handleReset}
          >
            <IconRotateCcw size={14} />
            {copy.resetFilters}
          </button>
        </div>

        <p className="dp-count" aria-live="polite">
          {copy.countPrefix}{' '}
          <strong>{format.integer(summary.totalCount)}</strong>{' '}
          {copy.countSeparator} {format.integer(DEMO_DATA.length)}{' '}
          {copy.countSuffix}
        </p>
      </div>

      {/* KPI cards */}
      <div className="dp-kpi-grid">
        <div className="dp-kpi-card">
          <span className="dp-kpi-label">{copy.kpi.volumeLabel}</span>
          <span className="dp-kpi-value">
            {format.integer(hasData ? summary.totalUnits : null)}
          </span>
          {hasData && summary.totalUnits !== null ? (
            <span className="dp-kpi-meta">{copy.kpi.volumeUnit}</span>
          ) : null}
        </div>

        <div className="dp-kpi-card">
          <span className="dp-kpi-label">{copy.kpi.rateLabel}</span>
          <span className="dp-kpi-value">
            {format.integer(summary.weightedRate)}
            {summary.weightedRate !== null ? (
              <> <span className="dp-kpi-unit">{copy.kpi.rateUnit}</span></>
            ) : null}
          </span>
          <span
            className={
              summary.variancePct === null
                ? 'dp-kpi-meta'
                : summary.variancePct >= 0
                  ? 'dp-kpi-meta dp-meta-ok'
                  : 'dp-kpi-meta dp-meta-warn'
            }
          >
            {summary.variancePct === null
              ? NOT_APPLICABLE
              : `${format.variance(summary.variancePct)} ${copy.kpi.targetLabel}`}
          </span>
        </div>

        <div className="dp-kpi-card">
          <span className="dp-kpi-label">{copy.kpi.setupLabel}</span>
          <span className="dp-kpi-value">
            {format.share(summary.setupSharePct)}
          </span>
          <span className="dp-kpi-meta">
            {hasData
              ? `${copy.kpi.runHoursLabel} ${hourDetail(summary.totalRunHours)} · ${copy.kpi.setupHoursLabel} ${hourDetail(summary.totalSetupHours)}`
              : NOT_APPLICABLE}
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
                  {filter.period !== 'B' ? (
                    <span className="dp-legend-item">
                      <span className="dp-swatch dp-swatch-a" aria-hidden="true" />
                      {copy.subPeriodChart.periodALegend}
                    </span>
                  ) : null}
                  {filter.period !== 'A' ? (
                    <span className="dp-legend-item">
                      <span className="dp-swatch dp-swatch-b" aria-hidden="true" />
                      {copy.subPeriodChart.periodBLegend}
                    </span>
                  ) : null}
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
                        {format.integer(tick)}
                      </text>
                    </g>
                  );
                })}

                {visibleSubPeriods.map((stat, index) => {
                  const slotX = PLOT_LEFT + index * slotWidth;
                  const centerX = slotX + slotWidth / 2;
                  const barX = centerX - barWidth / 2;
                  const isActive = activeSubPeriod === stat.subPeriod;
                  const barY = stat.weightedRate === null ? null : yForValue(stat.weightedRate);
                  const targetY = stat.weightedTarget === null ? null : yForValue(stat.weightedTarget);
                  const slotLabel = [stat.subPeriod, ...subPeriodDetails(stat)].join(' · ');

                  return (
                    <g
                      key={stat.subPeriod}
                      className="dp-col-slot"
                      tabIndex={0}
                      role="button"
                      aria-label={slotLabel}
                      onMouseEnter={() => setActiveSubPeriod(stat.subPeriod)}
                      onFocus={() => setActiveSubPeriod(stat.subPeriod)}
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

                      {barY !== null ? (
                        <rect
                          x={barX}
                          y={barY}
                          width={barWidth}
                          height={Math.max(0, PLOT_BOTTOM - barY)}
                          rx="3"
                          className={stat.period === 'B' ? 'dp-bar dp-bar-b' : 'dp-bar dp-bar-a'}
                        />
                      ) : null}
                      {targetY !== null ? (
                        <line
                          x1={barX - 7}
                          y1={targetY}
                          x2={barX + barWidth + 7}
                          y2={targetY}
                          className="dp-target-line"
                        />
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
                  <>
                    <strong>{activeStat.subPeriod}</strong>
                    {subPeriodDetails(activeStat).map((detail) => (
                      <Fragment key={detail}>
                        <span className="dp-readout-sep">·</span>
                        <span>{detail}</span>
                      </Fragment>
                    ))}
                  </>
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
                {visibleGroups.map((group) => (
                  <div key={group.group} className="dp-group-row">
                    <div className="dp-group-top">
                      <span className="dp-group-name">
                        {`${copy.groupPrefix} ${group.group}`}
                        {group.count === 0 ? (
                          <span className="dp-sr-only">{` · ${copy.noData}`}</span>
                        ) : null}
                      </span>
                      <span className="dp-group-rate">
                        {group.weightedRate === null && group.weightedTarget === null
                          ? NOT_APPLICABLE
                          : `${format.integer(group.weightedRate)} / ${format.integer(group.weightedTarget)} ${copy.groupChart.rateUnit}`}
                      </span>
                    </div>

                    <div className="dp-track" aria-hidden="true">
                      {group.weightedRate !== null ? (
                        <div
                          className={
                            group.weightedTarget === null
                              ? 'dp-track-fill'
                              : group.weightedRate >= group.weightedTarget
                                ? 'dp-track-fill is-ok'
                                : 'dp-track-fill is-below'
                          }
                          style={{ width: `${(group.weightedRate / groupMax) * 100}%` }}
                        />
                      ) : null}
                      {group.weightedTarget !== null ? (
                        <span
                          className="dp-track-target"
                          style={{ left: `${(group.weightedTarget / groupMax) * 100}%` }}
                        />
                      ) : null}
                    </div>

                    <div className="dp-group-meta">
                      <span>
                        {`${copy.groupChart.volumeLabel}: ${format.integer(group.count === 0 ? null : group.units)}`}
                      </span>
                      <span>
                        {`${copy.groupChart.setupLabel}: ${format.share(group.setupSharePct)}`}
                      </span>
                    </div>
                  </div>
                ))}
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
              <div id="dp-batches-table-wrap">
                <p id="dp-tolerance-legend" className="dp-group-hint dp-table-legend">
                  {copy.table.toleranceLegend(format.wholePercent(MIN_ACCEPTABLE_RATE_RATIO * 100))}
                </p>
                <div className="dp-table-wrap">
                  <table className="dp-table" aria-describedby="dp-tolerance-legend">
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
                          <td className="dp-num">{format.integer(row.units >= 0 ? row.units : null)}</td>
                          <td className="dp-num">
                            {Number.isFinite(row.setupHours) && row.setupHours >= 0 && Number.isFinite(row.setupHours * 60)
                              ? `${format.integer(row.setupHours * 60)} ${copy.table.minutesUnit}`
                              : NOT_APPLICABLE}
                          </td>
                          <td className="dp-num">
                            {format.integer(row.actualRate)}
                          </td>
                          <td className="dp-num">
                            {row.isWithinTolerance === null ? NOT_APPLICABLE : (
                              <span className={row.isWithinTolerance ? 'dp-status-tag is-ok' : 'dp-status-tag is-warn'}>
                                {row.isWithinTolerance ? copy.table.withinTolerance : copy.table.needsReview}
                                {row.variancePct === null ? '' : ` (${format.variance(row.variancePct)})`}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
