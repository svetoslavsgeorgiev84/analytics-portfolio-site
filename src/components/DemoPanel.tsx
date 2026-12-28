import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';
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
  onFullscreenOpen: () => void;
  onFullscreenClose: () => boolean;
}

const DEFAULT_FILTER: DemoFilter = {
  period: 'ALL',
  group: 'ALL',
  line: 'ALL',
};

interface InlinePosition {
  x: number;
  y: number;
  height: number;
  buttonTop: number;
}

function restoreInlinePosition(button: HTMLButtonElement, page: InlinePosition) {
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('.site-header');
  const covered = header && getComputedStyle(header).position === 'sticky'
    ? Math.max(0, header.getBoundingClientRect().bottom)
    : 0;
  const rect = button.getBoundingClientRect();
  const min = covered + 7;
  const max = root.clientHeight - rect.height - 7;
  const buttonY = rect.top + window.scrollY;
  let targetY = page.y;
  if (buttonY - page.y < min || buttonY - page.y > max) {
    const targetTop = max >= min
      ? Math.max(min, Math.min(page.buttonTop, max))
      : Math.max(covered, Math.min(page.buttonTop, root.clientHeight - rect.height));
    targetY = buttonY - targetTop;
  }
  const top = Math.max(0, Math.min(targetY, root.scrollHeight - root.clientHeight));
  window.scrollTo({ left: page.x, top, behavior: 'instant' });
  button.focus({ preventScroll: true });
}

function controlVisibility(dialog: HTMLDialogElement, control: HTMLElement, table: HTMLDivElement | null) {
  const dialogTop = dialog.getBoundingClientRect().top + dialog.clientTop;
  const dialogHeight = dialog.clientHeight;
  const rect = control.getBoundingClientRect();
  const topDelta = rect.top - dialogTop;
  const bottomDelta = rect.bottom - dialogTop - dialogHeight;
  const visibleHeight = Math.min(rect.bottom, dialogTop + dialogHeight) - Math.max(rect.top, dialogTop);
  const row = control === table ? table.querySelector('tbody tr') ?? table.querySelector('thead tr') : null;
  const requiredHeight = Math.min(rect.height, dialogHeight, row?.getBoundingClientRect().height ?? rect.height);
  return {
    sufficient: requiredHeight > 0 && visibleHeight >= requiredHeight - 0.5,
    delta: Math.max(Math.min(topDelta, bottomDelta), Math.min(0, Math.max(topDelta, bottomDelta))),
  };
}

function revealDialogControl(dialog: HTMLDialogElement, control: HTMLElement, table: HTMLDivElement | null) {
  const { sufficient, delta } = controlVisibility(dialog, control, table);
  if (!sufficient && Math.abs(delta) > 0.5) {
    dialog.scrollTo({ top: dialog.scrollTop + delta, behavior: 'instant' });
  }
}

export function DemoPanel({ copy, locale, onFullscreenOpen, onFullscreenClose }: DemoPanelProps) {
  const [filter, setFilter] = useState<DemoFilter>(DEFAULT_FILTER);
  const [activeSubPeriod, setActiveSubPeriod] = useState<DemoSubPeriod | null>(null);
  const [preview, setPreview] = useState<{
    subPeriod: DemoSubPeriod;
    source: 'mouse' | 'keyboard';
  } | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTableOpen, setIsTableOpen] = useState(false);
  const [tableOverflows, setTableOverflows] = useState(false);
  const [chartSize, setChartSize] = useState({ width: 0, rem: 16 });

  const inlinePanelRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const periodRef = useRef<HTMLSelectElement>(null);
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const remRef = useRef<HTMLSpanElement>(null);
  const pageBeforeExpand = useRef<InlinePosition | null>(null);
  const mousePosition = useRef<{ x: number; y: number } | null>(null);
  const releasedAt = useRef<{ subPeriod: DemoSubPeriod; x: number; y: number } | null>(null);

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

  const hasData = summary.totalCount > 0;

  useLayoutEffect(() => {
    if (!isExpanded) {
      const page = pageBeforeExpand.current;
      if (page) {
        pageBeforeExpand.current = null;
        const handledByHistory = onFullscreenClose();
        if (!handledByHistory && toggleRef.current) restoreInlinePosition(toggleRef.current, page);
      }
      return;
    }

    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    toggleRef.current?.focus({ preventScroll: true });
    dialog.scrollTop = 0;

    return () => {
      if (dialog.open) dialog.close();
    };
  }, [isExpanded, onFullscreenClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isExpanded || !dialog) return;

    let frame = 0;
    const controller = new AbortController();
    const activeControl = () => {
      const active = document.activeElement;
      return active instanceof HTMLElement && active !== dialog && dialog.contains(active) ? active : null;
    };
    const measure = () => {
      const control = activeControl();
      return {
        control,
        width: dialog.clientWidth,
        height: dialog.clientHeight,
        visible: !!control && controlVisibility(dialog, control, tableWrapRef.current).sufficient,
      };
    };
    let before = measure();
    const sizeChanged = () => before.width !== dialog.clientWidth || before.height !== dialog.clientHeight;
    const remember = (event: Event) => {
      const table = tableWrapRef.current;
      if (event instanceof KeyboardEvent && table && document.activeElement === table) {
        const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
        const hasOtherModifier = (altKey && key !== 'Alt') || (ctrlKey && key !== 'Control')
          || (metaKey && key !== 'Meta') || (shiftKey && key !== 'Shift');
        const keepsTableContext = key === 'ArrowLeft' || key === 'ArrowRight'
          || key === 'Alt' || key === 'Control' || key === 'Meta' || key === 'Shift';
        if (!hasOtherModifier && keepsTableContext) return;
      }

      cancelAnimationFrame(frame);
      before = measure();
    };
    const observer = new ResizeObserver(() => {
      if (!sizeChanged()) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const current = activeControl();
          if (before.visible && current && current === before.control
            && dialog.matches(':modal') && document.hasFocus()) {
            revealDialogControl(dialog, current, tableWrapRef.current);
          }
          before = measure();
        });
      });
    });
    observer.observe(dialog);
    for (const type of ['focusin', 'wheel', 'touchstart', 'pointerdown', 'keydown']) {
      dialog.addEventListener(type, remember, {
        capture: true, passive: true, signal: controller.signal,
      });
    }
    dialog.addEventListener('scroll', () => {
      // Native clamping during resize must not replace the pre-resize measurement.
      if (!sizeChanged()) before = measure();
    }, { signal: controller.signal });
    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isExpanded]);

  useLayoutEffect(() => {
    const plot = plotRef.current;
    const rem = remRef.current;
    if (!plot || !rem) return;

    const measure = () => {
      const border = getComputedStyle(plot);
      const width = plot.getBoundingClientRect().width
        - parseFloat(border.borderLeftWidth) - parseFloat(border.borderRightWidth);
      const remSize = rem.getBoundingClientRect().width;
      setChartSize((previous) => previous.width === width && previous.rem === remSize
        ? previous
        : { width, rem: remSize });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(plot);
    observer.observe(rem);
    measure();
    return () => observer.disconnect();
  }, [isExpanded]);

  useLayoutEffect(() => {
    const wrap = tableWrapRef.current;
    if (!wrap || !isTableOpen || !hasData) return;

    const measure = () => setTableOverflows(wrap.scrollWidth > wrap.clientWidth);
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    if (wrap.firstElementChild) observer.observe(wrap.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [isExpanded, isTableOpen, hasData]);

  const clearPreview = () => {
    releasedAt.current = null;
    setPreview(null);
  };

  const closeDialog = () => {
    clearPreview();
    setIsExpanded(false);
  };

  const toggleExpanded = () => {
    if (isExpanded) {
      closeDialog();
      return;
    }
    pageBeforeExpand.current = {
      x: window.scrollX,
      y: window.scrollY,
      height: inlinePanelRef.current?.getBoundingClientRect().height ?? 0,
      buttonTop: toggleRef.current?.getBoundingClientRect().top ?? 0,
    };
    onFullscreenOpen();
    clearPreview();
    setIsExpanded(true);
  };

  const cycleDialogFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab' || event.defaultPrevented) return;
    const dialog = event.currentTarget;
    const table = tableWrapRef.current;
    const overflows = table !== null && table.scrollWidth > table.clientWidth;
    const tabbable = Array.from(
      dialog.querySelectorAll<HTMLElement>('button, select, [tabindex]'),
    ).filter((element) => (element === table ? overflows : element.tabIndex >= 0)
      && !element.matches(':disabled') && element.getClientRects().length > 0);
    const first = tabbable[0];
    const last = tabbable.at(-1);
    const active = document.activeElement;
    const inactiveTableStop = active === table && !overflows;
    const destination = inactiveTableStop ? (event.shiftKey ? last : first)
      : event.shiftKey && active === first ? last
        : !event.shiftKey && active === last ? first : undefined;
    if (destination) {
      event.preventDefault();
      destination.focus({ preventScroll: true });
      revealDialogControl(dialog, destination, table);
    }
  };

  const previewWithMouse = (event: PointerEvent<HTMLButtonElement>, subPeriod: DemoSubPeriod) => {
    if (event.pointerType !== 'mouse') return;
    const point = { x: event.clientX, y: event.clientY };
    const previous = mousePosition.current;
    mousePosition.current = point;
    if (previous?.x === point.x && previous.y === point.y) return;

    const release = releasedAt.current;
    if (release?.subPeriod === subPeriod && Math.hypot(point.x - release.x, point.y - release.y) < 4) return;
    releasedAt.current = null;
    setPreview((current) => current?.source === 'keyboard' || current?.subPeriod === subPeriod
      ? current
      : { subPeriod, source: 'mouse' });
  };

  const selectSubPeriod = (event: MouseEvent<HTMLButtonElement>, subPeriod: DemoSubPeriod) => {
    if (event.detail !== 0) {
      const point = { x: event.clientX, y: event.clientY };
      mousePosition.current = point;
      releasedAt.current = activeSubPeriod === subPeriod ? { subPeriod, ...point } : null;
      setPreview(null);
    }
    setActiveSubPeriod((current) => current === subPeriod ? null : subPeriod);
  };

  const handlePeriodChange = (value: string) => {
    clearPreview();
    const period = value as 'ALL' | DemoPeriod;
    setFilter((prev) => ({ ...prev, period }));
    if (period !== 'ALL') {
      setActiveSubPeriod((current) => summary.bySubPeriod.some(
        (stat) => stat.subPeriod === current && stat.period === period,
      ) ? current : null);
    }
  };

  const handleGroupChange = (value: string) => {
    clearPreview();
    setFilter((prev) => ({
      ...prev,
      group: value as 'ALL' | DemoGroup,
    }));
  };

  const handleLineChange = (value: string) => {
    clearPreview();
    setFilter((prev) => ({
      ...prev,
      line: value as 'ALL' | DemoLine,
    }));
  };

  const handleReset = () => {
    if (isExpanded) periodRef.current?.focus();
    setFilter(DEFAULT_FILTER);
    setActiveSubPeriod(null);
    clearPreview();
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
  const yTicks = [0, chartMax / 2, chartMax];
  const { width: chartWidth, rem } = chartSize;
  const chartHeight = Math.max(180, Math.min(248, Math.round(chartWidth * 0.4)));
  const yFontSize = 0.75 * rem;
  const xFontSize = 0.8125 * rem;
  const plotLeft = Math.ceil(8 + 0.61 * yFontSize * Math.max(...yTicks.map((tick) => format.integer(tick).length)));
  const plotRight = chartWidth - 5;
  const plotTop = Math.max(16, 0.7 * yFontSize);
  const slotWidth = (plotRight - plotLeft) / visibleSubPeriods.length;
  const staggerLabels = slotWidth < xFontSize * 1.3;
  const plotBottom = chartHeight - Math.max(34, (staggerLabels ? 2.65 : 1.45) * xFontSize);
  const barWidth = Math.min(56, slotWidth * 0.55);
  const markerExtension = Math.min(7, slotWidth * 0.12);
  const yForValue = (value: number) =>
    plotBottom - (Math.max(0, value) / chartMax) * (plotBottom - plotTop);
  const slots = visibleSubPeriods.map((stat, index) => {
    const x = plotLeft + index * slotWidth + 0.5;
    return {
      stat,
      x,
      center: x + (slotWidth - 1) / 2,
      labelY: plotBottom + (1.02 + (staggerLabels ? index % 2 * 1.3 : 0)) * xFontSize,
    };
  });
  const displayedSubPeriod = preview?.subPeriod ?? activeSubPeriod;
  const displayedStat = visibleSubPeriods.find((stat) => stat.subPeriod === displayedSubPeriod);

  // Group horizontal bar scaling
  const rawGroupMax = visibleGroups.reduce(
    (max, item) => Math.max(max, item.weightedRate ?? 0, item.weightedTarget ?? 0),
    0,
  );
  const paddedGroupMax = rawGroupMax * 1.12;
  const groupMax = rawGroupMax > 0
    ? (Number.isFinite(paddedGroupMax) ? paddedGroupMax : rawGroupMax)
    : 2500;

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

  function describeSubPeriod(stat: SubPeriodStat) {
    if (stat.count === 0) return copy.noData;
    const spoken = (value: string, unit = '') => value === NOT_APPLICABLE
      ? copy.subPeriodChart.notApplicable
      : `${value}${unit ? ` ${unit}` : ''}`;
    return copy.subPeriodChart.describe({
      rate: spoken(format.integer(stat.weightedRate), copy.subPeriodChart.spokenRateUnit),
      target: spoken(format.integer(stat.weightedTarget), copy.subPeriodChart.spokenRateUnit),
      variance: spoken(format.variance(stat.variancePct)),
      volume: spoken(format.integer(stat.units), copy.subPeriodChart.unitsLabel),
      count: format.integer(stat.count),
    });
  }

  const panelBody = (
    <>
      {/* Top bar */}
      <div className="dp-header">
        <div className="dp-header-title-wrap">
          <h3 className="dp-title">{copy.panelTitle}</h3>
          {isExpanded ? (
            <span className="dp-synthetic-tag">{copy.syntheticTag}</span>
          ) : null}
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="dp-expand-btn"
          aria-haspopup={isExpanded ? undefined : 'dialog'}
          aria-label={isExpanded ? copy.closeAriaLabel : copy.expandAriaLabel}
          onClick={toggleExpanded}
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
              ref={periodRef}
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

      {!hasData && (
        <div className="dp-empty" role="status">
          {copy.emptyState}
        </div>
      )}
      {/* Charts */}
      <div className="dp-charts-grid">
        {/* Inline SVG column chart (P1-P6) */}
        <section className="dp-chart-card">
          <div className="dp-chart-head">
            <h4 id="dp-period-title" className="dp-chart-title">{copy.subPeriodChart.title}</h4>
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

          <span id="dp-period-description" hidden>{copy.subPeriodChart.ariaLabel}</span>
          <div
            ref={plotRef}
            className="dp-chart-plot"
            role="group"
            aria-labelledby="dp-period-title"
            aria-describedby="dp-period-description"
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') {
                releasedAt.current = null;
                setPreview((current) => current?.source === 'mouse' ? null : current);
              }
            }}
          >
            <span ref={remRef} className="dp-chart-unit" aria-hidden="true" />
            {slotWidth > 1 && (
              <>
                <svg
                  className="dp-svg"
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  preserveAspectRatio="none"
                  style={{ height: chartHeight }}
                  aria-hidden="true"
                  focusable="false"
                >
                  {yTicks.map((tick) => {
                    const y = yForValue(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={plotLeft}
                          y1={y}
                          x2={plotRight}
                          y2={y}
                          className={tick === 0 ? 'dp-axis-base' : 'dp-gridline'}
                        />
                        <text
                          x={plotLeft - 7}
                          y={y + yFontSize * 0.32}
                          textAnchor="end"
                          className="dp-axis-label"
                        >
                          {format.integer(tick)}
                        </text>
                      </g>
                    );
                  })}

                  {slots.map(({ stat, x, center, labelY }) => {
                    const barX = center - barWidth / 2;
                    const isActive = activeSubPeriod === stat.subPeriod;
                    const barY = stat.weightedRate === null ? null : yForValue(stat.weightedRate);
                    const targetY = stat.weightedTarget === null ? null : yForValue(stat.weightedTarget);

                    return (
                      <g
                        key={stat.subPeriod}
                        className="dp-col-slot"
                      >
                        <rect
                          x={x}
                          y={plotTop}
                          width={slotWidth - 1}
                          height={chartHeight - plotTop - 2}
                          rx="4"
                          className={
                            preview?.subPeriod === stat.subPeriod ? 'dp-slot-bg is-preview' : 'dp-slot-bg'
                          }
                        />

                        {barY !== null ? (
                          <rect
                            x={barX}
                            y={barY}
                            width={barWidth}
                            height={Math.max(0, plotBottom - barY)}
                            rx="3"
                            className={stat.period === 'B' ? 'dp-bar dp-bar-b' : 'dp-bar dp-bar-a'}
                          />
                        ) : null}
                        {targetY !== null ? (
                          <line
                            x1={barX - markerExtension}
                            y1={targetY}
                            x2={barX + barWidth + markerExtension}
                            y2={targetY}
                            className="dp-target-line"
                          />
                        ) : null}

                        <text
                          x={center}
                          y={labelY}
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
                {slots.map(({ stat, x }) => (
                  <Fragment key={stat.subPeriod}>
                    <button
                      type="button"
                      className="dp-slot-button"
                      style={{
                        left: `${100 * x / chartWidth}%`,
                        width: `${100 * (slotWidth - 1) / chartWidth}%`,
                        top: plotTop,
                        height: chartHeight - plotTop - 2,
                      }}
                      aria-label={`${stat.subPeriod} — ${copy.periodPrefix} ${stat.period}`}
                      aria-describedby={`dp-description-${stat.subPeriod}`}
                      aria-pressed={activeSubPeriod === stat.subPeriod}
                      onPointerMove={(event) => previewWithMouse(event, stat.subPeriod)}
                      onPointerLeave={(event) => {
                        if (event.pointerType === 'mouse') {
                          setPreview((current) => current?.source === 'mouse'
                            && current.subPeriod === stat.subPeriod ? null : current);
                        }
                      }}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(':focus-visible')) {
                          setPreview({ subPeriod: stat.subPeriod, source: 'keyboard' });
                        }
                      }}
                      onBlur={() => {
                        setPreview((current) => current?.source === 'keyboard' ? null : current);
                      }}
                      onKeyDown={(event) => {
                        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
                          event.preventDefault();
                        }
                      }}
                      onClick={(event) => selectSubPeriod(event, stat.subPeriod)}
                    />
                    <span id={`dp-description-${stat.subPeriod}`} hidden>
                      {describeSubPeriod(stat)}
                    </span>
                  </Fragment>
                ))}
              </>
            )}
          </div>

          <div className="dp-readout">
            {displayedStat ? (
              <>
                <strong>{displayedStat.subPeriod}</strong>
                {subPeriodDetails(displayedStat).map((detail) => (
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
      {hasData && <div className="dp-table-card">
        <button
          type="button"
          className="dp-table-toggle"
          aria-expanded={isTableOpen}
          aria-controls={isTableOpen ? 'dp-batches-table-wrap' : undefined}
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
            <div
              ref={tableWrapRef}
              className="dp-table-wrap"
              tabIndex={tableOverflows ? 0 : -1}
              role="region"
              aria-label={copy.table.caption}
            >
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
      </div>}
    </>
  );

  if (isExpanded) {
    return (
      <>
        <div aria-hidden="true" style={{ height: pageBeforeExpand.current?.height }} />
        <dialog
          ref={dialogRef}
          className="dp-panel is-expanded"
          aria-label={copy.dialogAriaLabel}
          onKeyDown={cycleDialogFocus}
          onCancel={(event) => {
            event.preventDefault();
            closeDialog();
          }}
          onClose={(event) => {
            if (!event.currentTarget.open) closeDialog();
          }}
        >
          {panelBody}
        </dialog>
      </>
    );
  }

  return <div ref={inlinePanelRef} className="dp-panel">{panelBody}</div>;
}
