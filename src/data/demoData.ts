export type DemoPeriod = 'A' | 'B';
export type DemoSubPeriod = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6';
export type DemoGroup = 'A' | 'B' | 'C';
export type DemoLine = 'L1' | 'L2';

export interface DemoRecord {
  id: string;
  period: DemoPeriod;
  subPeriod: DemoSubPeriod;
  group: DemoGroup;
  line: DemoLine;
  units: number;
  runHours: number;
  setupHours: number;
  targetRate: number;
}

export interface DemoFilter {
  period: 'ALL' | DemoPeriod;
  group: 'ALL' | DemoGroup;
  line: 'ALL' | DemoLine;
}

export interface SubPeriodStat {
  subPeriod: DemoSubPeriod;
  period: DemoPeriod;
  units: number;
  weightedRate: number;
  weightedTarget: number;
  count: number;
}

export interface GroupStat {
  group: DemoGroup;
  units: number;
  weightedRate: number;
  weightedTarget: number;
  setupSharePct: number;
  count: number;
}

export interface DemoTableRow extends DemoRecord {
  actualRate: number;
  variancePct: number;
  isOnTarget: boolean;
}

export interface DemoSummary {
  totalCount: number;
  totalUnits: number;
  totalRunHours: number;
  totalSetupHours: number;
  weightedRate: number;
  weightedTarget: number;
  variancePct: number;
  setupSharePct: number;
  bySubPeriod: readonly SubPeriodStat[];
  byGroup: readonly GroupStat[];
  recentRows: readonly DemoTableRow[];
}

export const DEMO_SUB_PERIODS: readonly DemoSubPeriod[] = [
  'P1',
  'P2',
  'P3',
  'P4',
  'P5',
  'P6',
];

export const DEMO_GROUPS: readonly DemoGroup[] = ['A', 'B', 'C'];
export const DEMO_LINES: readonly DemoLine[] = ['L1', 'L2'];

export const ON_TARGET_RATIO = 0.92;
const RECENT_ROWS_LIMIT = 10;
const BATCHES_PER_SLOT = 4;
const GENERATOR_SEED = 20270415;

const PERIOD_BY_SUB: Record<DemoSubPeriod, DemoPeriod> = {
  P1: 'A',
  P2: 'A',
  P3: 'A',
  P4: 'B',
  P5: 'B',
  P6: 'B',
};

interface GroupParams {
  targetRate: number;
  setupMin: number;
  setupMax: number;
}

const GROUP_PARAMS: Record<DemoGroup, GroupParams> = {
  A: { targetRate: 2000, setupMin: 0.3, setupMax: 0.5 },
  B: { targetRate: 1500, setupMin: 0.5, setupMax: 0.85 },
  C: { targetRate: 1000, setupMin: 0.8, setupMax: 1.3 },
};

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDemoData(): readonly DemoRecord[] {
  const rand = createSeededRandom(GENERATOR_SEED);
  const rows: DemoRecord[] = [];
  let seq = 101;

  for (const subPeriod of DEMO_SUB_PERIODS) {
    const period = PERIOD_BY_SUB[subPeriod];

    for (const group of DEMO_GROUPS) {
      const params = GROUP_PARAMS[group];

      for (const line of DEMO_LINES) {
        for (let b = 0; b < BATCHES_PER_SLOT; b += 1) {
          const runHours = round(2.6 + rand() * 1.8, 1);

          // Clean-room synthetic pattern: Period B improves modestly;
          // Line L2 shows extra friction specifically on Group C.
          let baseRateFactor = 0.97;
          if (period === 'B') {
            baseRateFactor += 0.05;
          }
          if (line === 'L2' && group === 'C') {
            baseRateFactor -= 0.08;
          } else if (line === 'L2') {
            baseRateFactor -= 0.02;
          }

          const jitter = (rand() - 0.5) * 0.14;
          const rateFactor = Math.max(0.8, Math.min(1.12, baseRateFactor + jitter));
          const units =
            Math.round((runHours * params.targetRate * rateFactor) / 10) * 10;

          const setupBase =
            params.setupMin + rand() * (params.setupMax - params.setupMin);
          const periodSetupFactor = period === 'B' ? 0.9 : 1.0;
          const lineSetupFactor =
            line === 'L2' ? (group === 'C' ? 1.25 : 1.12) : 1.0;
          const setupHours = round(
            setupBase * periodSetupFactor * lineSetupFactor,
            2,
          );

          rows.push({
            id: `S-${seq}`,
            period,
            subPeriod,
            group,
            line,
            units,
            runHours,
            setupHours,
            targetRate: params.targetRate,
          });
          seq += 1;
        }
      }
    }
  }

  return rows;
}

export const DEMO_DATA: readonly DemoRecord[] = buildDemoData();

export function filterDemoData(
  records: readonly DemoRecord[],
  filter: DemoFilter,
): DemoRecord[] {
  return records.filter((row) => {
    if (filter.period !== 'ALL' && row.period !== filter.period) return false;
    if (filter.group !== 'ALL' && row.group !== filter.group) return false;
    if (filter.line !== 'ALL' && row.line !== filter.line) return false;
    return true;
  });
}

function weightedMetrics(rows: readonly DemoRecord[]) {
  let units = 0;
  let runHours = 0;
  let setupHours = 0;
  let targetUnits = 0;

  for (const row of rows) {
    units += row.units;
    runHours += row.runHours;
    setupHours += row.setupHours;
    targetUnits += row.targetRate * row.runHours;
  }

  const totalHours = runHours + setupHours;
  const weightedRate = runHours > 0 ? units / runHours : 0;
  const weightedTarget = runHours > 0 ? targetUnits / runHours : 0;
  const setupSharePct = totalHours > 0 ? (setupHours / totalHours) * 100 : 0;
  const variancePct =
    weightedTarget > 0
      ? ((weightedRate - weightedTarget) / weightedTarget) * 100
      : 0;

  return {
    units,
    runHours: round(runHours, 1),
    setupHours: round(setupHours, 2),
    weightedRate: Math.round(weightedRate),
    weightedTarget: Math.round(weightedTarget),
    setupSharePct: round(setupSharePct, 1),
    variancePct: round(variancePct, 1),
  };
}

export function computeDemoSummary(records: readonly DemoRecord[]): DemoSummary {
  const overall = weightedMetrics(records);

  const subBuckets = new Map<DemoSubPeriod, DemoRecord[]>();
  for (const sub of DEMO_SUB_PERIODS) {
    subBuckets.set(sub, []);
  }
  for (const row of records) {
    subBuckets.get(row.subPeriod)?.push(row);
  }

  const bySubPeriod: SubPeriodStat[] = DEMO_SUB_PERIODS.map((subPeriod) => {
    const bucket = subBuckets.get(subPeriod) ?? [];
    const m = weightedMetrics(bucket);
    return {
      subPeriod,
      period: PERIOD_BY_SUB[subPeriod],
      units: m.units,
      weightedRate: m.weightedRate,
      weightedTarget: m.weightedTarget,
      count: bucket.length,
    };
  });

  const groupBuckets = new Map<DemoGroup, DemoRecord[]>();
  for (const group of DEMO_GROUPS) {
    groupBuckets.set(group, []);
  }
  for (const row of records) {
    groupBuckets.get(row.group)?.push(row);
  }

  const byGroup: GroupStat[] = DEMO_GROUPS.map((group) => {
    const bucket = groupBuckets.get(group) ?? [];
    const m = weightedMetrics(bucket);
    return {
      group,
      units: m.units,
      weightedRate: m.weightedRate,
      weightedTarget: m.weightedTarget,
      setupSharePct: m.setupSharePct,
      count: bucket.length,
    };
  });

  const recentRows: DemoTableRow[] = [...records]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, RECENT_ROWS_LIMIT)
    .map((row) => {
      const actualRate = Math.round(row.units / row.runHours);
      const variancePct = round(
        ((actualRate - row.targetRate) / row.targetRate) * 100,
        1,
      );
      return {
        ...row,
        actualRate,
        variancePct,
        isOnTarget: row.units / row.runHours >= ON_TARGET_RATIO * row.targetRate,
      };
    });

  return {
    totalCount: records.length,
    totalUnits: overall.units,
    totalRunHours: overall.runHours,
    totalSetupHours: overall.setupHours,
    weightedRate: overall.weightedRate,
    weightedTarget: overall.weightedTarget,
    variancePct: overall.variancePct,
    setupSharePct: overall.setupSharePct,
    bySubPeriod,
    byGroup,
    recentRows,
  };
}