import type { DemoSlotId } from '../config';
import type { Locale } from '../content';

interface DemoMockupProps {
  variant: DemoSlotId;
  locale: Locale;
}

const CHART_BARS = [
  { label: 'P1', a: 56, b: 64 },
  { label: 'P2', a: 62, b: 70 },
  { label: 'P3', a: 54, b: 68 },
  { label: 'P4', a: 72, b: 78 },
  { label: 'P5', a: 68, b: 84 },
  { label: 'P6', a: 76, b: 88 },
] as const;

export function DemoMockup({ variant, locale }: DemoMockupProps) {
  const isBg = locale === 'bg';
  const badge = isBg ? 'Синтетичен пример' : 'Synthetic sample';

  if (variant === 'overview') {
    return (
      <div className="mockup" aria-hidden="true">
        <div className="mockup-bar">
          <span className="mockup-title">
            {isBg ? 'Обобщение · Период A / B' : 'Overview · Period A / B'}
          </span>
          <span className="mockup-pill">{badge}</span>
        </div>

        <div className="kpi-row">
          <div className="kpi-cell">
            <span className="kpi-label">{isBg ? 'Общ обем' : 'Total volume'}</span>
            <span className="kpi-val">142,800</span>
            <span className="kpi-delta">+6.4% vs. A</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">{isBg ? 'Претеглена скорост' : 'Weighted speed'}</span>
            <span className="kpi-val">3,120 / h</span>
            <span className="kpi-delta">+4.1% vs. A</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">{isBg ? 'Дял настройки' : 'Setup share'}</span>
            <span className="kpi-val">14.2%</span>
            <span className="kpi-delta">-1.8 pp</span>
          </div>
        </div>

        <div className="chart-wrap">
          <div className="chart-legend">
            <span>
              <i className="legend-dot legend-a" />
              {isBg ? 'Период A' : 'Period A'}
            </span>
            <span>
              <i className="legend-dot legend-b" />
              {isBg ? 'Период B' : 'Period B'}
            </span>
          </div>
          <svg
            viewBox="0 0 420 116"
            className="chart-svg"
            role="presentation"
            preserveAspectRatio="xMidYMid meet"
          >
            <line x1="20" y1="20" x2="400" y2="20" stroke="#E5E9EE" strokeWidth="1" />
            <line x1="20" y1="56" x2="400" y2="56" stroke="#E5E9EE" strokeWidth="1" />
            <line x1="20" y1="92" x2="400" y2="92" stroke="#D6DCE2" strokeWidth="1" />
            {CHART_BARS.map((bar, index) => {
              const xBase = 36 + index * 60;
              const hA = Math.round(bar.a * 0.78);
              const hB = Math.round(bar.b * 0.78);
              return (
                <g key={bar.label}>
                  <rect
                    x={xBase}
                    y={92 - hA}
                    width="16"
                    height={hA}
                    rx="2"
                    fill="#CBD5E1"
                  />
                  <rect
                    x={xBase + 20}
                    y={92 - hB}
                    width="16"
                    height={hB}
                    rx="2"
                    fill="#1B4B72"
                  />
                  <text
                    x={xBase + 18}
                    y="108"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#4B5563"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                  >
                    {bar.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  if (variant === 'categories') {
    const rows = [
      { group: isBg ? 'Категория A' : 'Material Group A', op: isBg ? 'Операция 01' : 'Operation 01', vol: '64,200', spd: '3,340' },
      { group: isBg ? 'Категория B' : 'Material Group B', op: isBg ? 'Операция 01' : 'Operation 01', vol: '48,900', spd: '2,980' },
      { group: isBg ? 'Категория C' : 'Material Group C', op: isBg ? 'Операция 02' : 'Operation 02', vol: '29,700', spd: '2,760' },
    ];

    return (
      <div className="mockup" aria-hidden="true">
        <div className="mockup-bar">
          <span className="mockup-title">
            {isBg ? 'Разбивка по категории' : 'Category breakdown'}
          </span>
          <span className="mockup-pill">{badge}</span>
        </div>

        <table className="mock-table">
          <thead>
            <tr>
              <th>{isBg ? 'Група' : 'Group'}</th>
              <th>{isBg ? 'Операция' : 'Operation'}</th>
              <th className="num">{isBg ? 'Обем' : 'Volume'}</th>
              <th className="num">{isBg ? 'Скор./ч' : 'Rate/h'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.group}>
                <td>{row.group}</td>
                <td className="muted">{row.op}</td>
                <td className="num">{row.vol}</td>
                <td className="num">{row.spd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const logRows = [
    { batch: 'S-104', unit: isBg ? 'Линия 01 · Смяна A' : 'Unit 01 · Shift A', setup: '42 min', varPct: '+1.2%', ok: true },
    { batch: 'S-105', unit: isBg ? 'Линия 01 · Смяна B' : 'Unit 01 · Shift B', setup: '68 min', varPct: '-7.8%', ok: false },
    { batch: 'S-106', unit: isBg ? 'Линия 02 · Смяна A' : 'Unit 02 · Shift A', setup: '39 min', varPct: '+2.5%', ok: true },
  ];

  return (
    <div className="mockup" aria-hidden="true">
      <div className="mockup-bar">
        <span className="mockup-title">
          {isBg ? 'Настройки и отклонения' : 'Setup & variance log'}
        </span>
        <span className="mockup-pill">{badge}</span>
      </div>

      <table className="mock-table">
        <thead>
          <tr>
            <th>{isBg ? 'Партида' : 'Batch'}</th>
            <th>{isBg ? 'Поток' : 'Line / Shift'}</th>
            <th className="num">{isBg ? 'Настр.' : 'Setup'}</th>
            <th className="num">{isBg ? 'Статус' : 'Status'}</th>
          </tr>
        </thead>
        <tbody>
          {logRows.map((row) => (
            <tr key={row.batch}>
              <td className="mono">{row.batch}</td>
              <td className="muted">{row.unit}</td>
              <td className="num">{row.setup}</td>
              <td className="num">
                <span className={row.ok ? 'tag tag-ok' : 'tag tag-warn'}>
                  {row.ok
                    ? isBg
                      ? `В норма (${row.varPct})`
                      : `On target (${row.varPct})`
                    : isBg
                      ? `Преглед (${row.varPct})`
                      : `Review (${row.varPct})`}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
