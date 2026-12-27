import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, test } from 'node:test';
import { content } from '../src/content.ts';
import {
  computeDemoSummary,
  DEMO_DATA,
  filterDemoData,
  MIN_ACCEPTABLE_RATE_RATIO,
} from '../src/data/demoData.ts';
import { createDemoFormatters } from '../src/demoFormat.ts';

const periods = ['A', 'B'];
const groups = ['A', 'B', 'C'];
const lines = ['L1', 'L2'];
const subPeriods = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
const targetByGroup = { A: 2000, B: 1500, C: 1000 };
const all = { period: 'ALL', group: 'ALL', line: 'ALL' };
const combinations = ['ALL', ...periods].flatMap((period) =>
  ['ALL', ...groups].flatMap((group) =>
    ['ALL', ...lines].map((line) => ({ period, group, line })),
  ),
);
const tolerance = 1e-9;
const digest = (rows) => createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const generatorDigest = '0f524ca9ddf732a58621083e379473aa0c1eb2f286e15a420c32fe52ca0dfd7f';

// The documented four-batch cells predict record IDs independently of filtering.
const expectedLayout = subPeriods.flatMap((subPeriod, subIndex) =>
  groups.flatMap((group, groupIndex) => lines.flatMap((line, lineIndex) =>
    Array.from({ length: 4 }, (_, batch) => ({
      id: `S-${101 + subIndex * 24 + groupIndex * 8 + lineIndex * 4 + batch}`,
      subPeriod,
      period: subIndex < 3 ? 'A' : 'B',
      group,
      line,
    })),
  )),
);
const rowsById = new Map(DEMO_DATA.map((row) => [row.id, row]));

function close(actual, expected, label) {
  if (expected === null) {
    assert.equal(actual, null, label);
    return;
  }
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected}, got ${actual}`);
}

function fixture(overrides = {}) {
  return {
    id: 'S-101', period: 'A', subPeriod: 'P1', group: 'A', line: 'L1',
    units: 1000, runHours: 1, setupHours: 0.25, targetRate: 1000,
    ...overrides,
  };
}

function expectedIds(filter) {
  return expectedLayout.filter((row) =>
    (filter.period === 'ALL' || row.period === filter.period)
    && (filter.group === 'ALL' || row.group === filter.group)
    && (filter.line === 'ALL' || row.line === filter.line),
  ).map((row) => row.id);
}

function primaryTotals(rows) {
  // The generator supplies tenths of a run hour and hundredths of a setup hour.
  // Sum their integer units to derive expectations independently of float summation.
  let units = 0;
  let runTenths = 0;
  let setupHundredths = 0;
  let targetTenths = 0;
  for (const row of rows) {
    const tenths = Math.round(row.runHours * 10);
    units += row.units;
    runTenths += tenths;
    setupHundredths += Math.round(row.setupHours * 100);
    targetTenths += tenths * row.targetRate;
  }
  return { units, runTenths, setupHundredths, targetTenths };
}

function referenceMetrics(rows) {
  const { units, runTenths, setupHundredths, targetTenths } = primaryTotals(rows);
  return {
    units, runTenths, setupHundredths,
    weightedRate: runTenths ? units * 10 / runTenths : null,
    weightedTarget: runTenths ? targetTenths / runTenths : null,
    variancePct: targetTenths ? (units * 10 - targetTenths) * 100 / targetTenths : null,
    setupSharePct: runTenths ? setupHundredths * 100 / (runTenths * 10 + setupHundredths) : null,
  };
}

function checkMetrics(actual, expected, fields, label) {
  for (const field of fields) close(actual[field], expected[field], `${label} ${field}`);
}

describe('G01 — Generator and primary data', () => {
  test('reloads an identical 144-record dataset and matches the pre-change checksum', async () => {
    const { DEMO_DATA: reloaded } = await import('../src/data/demoData.ts?independent-load');
    assert.notEqual(reloaded, DEMO_DATA);
    assert.deepEqual(reloaded, DEMO_DATA);
    assert.equal(digest(DEMO_DATA), generatorDigest);
    assert.equal(DEMO_DATA.length, 144);
    assert.equal(rowsById.size, 144);
  });

  test('contains 36 four-record cells with the expected identities, periods and primary values', () => {
    assert.deepEqual(DEMO_DATA.map(({ id, subPeriod, period, group, line }) =>
      ({ id, subPeriod, period, group, line })), expectedLayout);
    for (const [field, values, count] of [
      ['subPeriod', subPeriods, 24], ['period', periods, 72], ['group', groups, 48], ['line', lines, 72],
    ]) {
      for (const value of values) {
        assert.equal(DEMO_DATA.filter((row) => row[field] === value).length, count, `${field} ${value}`);
      }
    }
    const cells = new Map();
    for (const row of DEMO_DATA) {
      const cell = [row.subPeriod, row.group, row.line].join('/');
      cells.set(cell, (cells.get(cell) ?? 0) + 1);
      assert.equal(row.targetRate, targetByGroup[row.group], row.id);
      for (const value of [row.units, row.runHours, row.setupHours, row.targetRate]) {
        assert.ok(Number.isFinite(value) && value > 0, row.id);
      }
      assert.equal(row.units % 10, 0, row.id);
      assert.equal(row.runHours, Math.round(row.runHours * 10) / 10, row.id);
      assert.equal(row.setupHours, Math.round(row.setupHours * 100) / 100, row.id);
    }
    assert.equal(cells.size, 36);
    for (const [cell, count] of cells) assert.equal(count, 4, cell);
  });
});

describe('G02 — Filtering', () => {
  test('matches independent counts, IDs and membership for all 36 filters', () => {
    const frequencies = {};
    for (const filter of combinations) {
      const label = Object.values(filter).join('/');
      const key = Object.values(filter).map((value) => value === 'ALL' ? '0' : '1').join('');
      const expectedCount = { '000': 144, '100': 72, '010': 48, '001': 72,
        '110': 24, '101': 36, '011': 24, '111': 12 }[key];
      frequencies[key] = (frequencies[key] ?? 0) + 1;
      const filtered = filterDemoData(DEMO_DATA, filter);
      const ids = filtered.map((row) => row.id);
      assert.equal(ids.length, expectedCount, label);
      assert.equal(new Set(ids).size, expectedCount, label);
      assert.deepEqual([...ids].sort(), expectedIds(filter), label);
      for (const row of filtered) {
        for (const field of ['period', 'group', 'line']) {
          if (filter[field] !== 'ALL') assert.equal(row[field], filter[field], `${label} ${row.id} ${field}`);
        }
        assert.equal(row, rowsById.get(row.id), `${label} ${row.id}`);
      }
    }
    assert.deepEqual(frequencies, { '000': 1, '100': 2, '010': 3, '001': 2, '110': 6, '101': 4, '011': 6, '111': 12 });
    assert.equal(digest(DEMO_DATA), generatorDigest);
  });
});

describe('G03 — Core weighted metrics', () => {
  const references = [
    ['Overall', all, 144, 724560, 4946, 10865, 743150, 1464.941366761019, 1502.5272947836636, -2.501513826280024, 18.01077496891836],
    ['Period A', { ...all, period: 'A' }, 72, 359240, 2530, 5686, 378700, 1419.9209486166008, 1496.8379446640315, -5.138632162661738, 18.35022268121087],
    ['Period B', { ...all, period: 'B' }, 72, 365320, 2416, 5179, 364450, 1512.0860927152319, 1508.4850993377484, 0.23871587323363974, 17.652271720235863],
    ['Group C', { ...all, group: 'C' }, 48, 156110, 1640, 5581, 164000, 951.890243902439, 1000, -4.810975609756097, 25.39010964014376],
  ];
  for (const [label, filter, count, units, run, setup, targetUnits, weightedRate, weightedTarget, variancePct, setupSharePct] of references) {
    test(`matches the independent ${label} reference`, () => {
      const rows = filterDemoData(DEMO_DATA, filter);
      assert.deepEqual(primaryTotals(rows), { units, runTenths: run, setupHundredths: setup, targetTenths: targetUnits * 10 });
      const summary = computeDemoSummary(rows);
      assert.equal(summary.totalCount, count);
      assert.equal(summary.totalUnits, units);
      close(summary.totalRunHours, run / 10, `${label} run hours`);
      close(summary.totalSetupHours, setup / 100, `${label} setup hours`);
      close(summary.totalRunHours * summary.weightedTarget, targetUnits, `${label} target volume`);
      checkMetrics(summary, { weightedRate, weightedTarget, variancePct, setupSharePct },
        ['weightedRate', 'weightedTarget', 'variancePct', 'setupSharePct'], label);
    });
  }

  test('weights by run time, computes variance against target volume and divides setups by total time', () => {
    const rows = [fixture({ targetRate: 1200 }), fixture({ id: 'S-102', units: 6000, runHours: 3, setupHours: 0.75, targetRate: 1800 })];
    const summary = computeDemoSummary(rows);
    assert.deepEqual([summary.totalCount, summary.totalUnits, summary.totalRunHours, summary.totalSetupHours], [2, 7000, 4, 1]);
    assert.equal(summary.weightedRate, 1750);
    assert.equal(summary.weightedTarget, 1650);
    assert.equal(summary.weightedTarget * summary.totalRunHours, 6600);
    close(summary.variancePct, 6.060606060606061, 'weighted variance');
    assert.equal(summary.setupSharePct, 20);
  });

  test('preserves aggregate invariants under reorder and duplication', () => {
    const fields = ['weightedRate', 'weightedTarget', 'variancePct', 'setupSharePct'];
    const original = computeDemoSummary(DEMO_DATA);
    const reordered = computeDemoSummary([...DEMO_DATA].reverse());
    const doubled = computeDemoSummary([...DEMO_DATA, ...DEMO_DATA]);
    checkMetrics(reordered, original, fields, 'reordered');
    checkMetrics(doubled, original, fields, 'doubled');
    for (const field of ['totalCount', 'totalUnits', 'totalRunHours', 'totalSetupHours']) {
      close(doubled[field], original[field] * 2, field);
    }
    const rates = DEMO_DATA.map((row) => row.units / row.runHours);
    assert.ok(original.weightedRate >= Math.min(...rates) && original.weightedRate <= Math.max(...rates));
    assert.ok(original.setupSharePct >= 0 && original.setupSharePct <= 100);
    assert.equal(computeDemoSummary([fixture()]).variancePct, 0);
  });
});

describe('G04 — Aggregations and recent batches', () => {
  test('checks 36 summaries, 108 groups, 216 sub-periods and 360 recent row positions', () => {
    const frozen = Object.freeze(DEMO_DATA.map((row) => Object.freeze({ ...row })));
    const checked = { total: 0, groups: 0, nonEmptyGroups: 0, subPeriods: 0, nonEmptySubPeriods: 0, recent: 0 };
    const tableIds = new Set();
    for (const filter of combinations) {
      const label = Object.values(filter).join('/');
      const summary = computeDemoSummary(filterDemoData(frozen, filter));
      const ids = expectedIds(filter);
      const records = ids.map((id) => rowsById.get(id));
      const reference = referenceMetrics(records);
      assert.equal(summary.totalCount, ids.length, label);
      assert.equal(summary.totalUnits, reference.units, label);
      close(summary.totalRunHours, reference.runTenths / 10, `${label} run time`);
      close(summary.totalSetupHours, reference.setupHundredths / 100, `${label} setup time`);
      checkMetrics(summary, reference, ['weightedRate', 'weightedTarget', 'variancePct', 'setupSharePct'], label);
      checked.total++;

      for (const [bucket, field, keys, metric] of [
        [summary.byGroup, 'group', groups, 'setupSharePct'],
        [summary.bySubPeriod, 'subPeriod', subPeriods, 'variancePct'],
      ]) {
        assert.deepEqual(bucket.map((item) => item[field]), keys, label);
        assert.equal(bucket.reduce((sum, item) => sum + item.units, 0), summary.totalUnits, label);
        assert.equal(bucket.reduce((sum, item) => sum + item.count, 0), summary.totalCount, label);
        for (const item of bucket) {
          const value = item[field];
          const series = records.filter((row) => row[field] === value);
          const expected = referenceMetrics(series);
          const bucketLabel = `${label} ${value}`;
          assert.equal(item.count, series.length, bucketLabel);
          assert.equal(item.units, expected.units, bucketLabel);
          checkMetrics(item, expected, ['weightedRate', 'weightedTarget', metric], bucketLabel);
          if (field === 'group') {
            checked.groups++;
            if (series.length) checked.nonEmptyGroups++;
          } else {
            assert.equal(item.period, subPeriods.indexOf(value) < 3 ? 'A' : 'B', bucketLabel);
            checked.subPeriods++;
            if (series.length) checked.nonEmptySubPeriods++;
          }
        }
      }

      const recentIds = summary.recentRows.map((row) => row.id);
      assert.deepEqual(recentIds, ids.slice(-10).reverse(), `${label} recent batches`);
      for (const id of recentIds) tableIds.add(id);
      checked.recent += recentIds.length;
    }
    assert.deepEqual(checked, { total: 36, groups: 108, nonEmptyGroups: 54, subPeriods: 216, nonEmptySubPeriods: 144, recent: 360 });
    assert.equal(tableIds.size, 120);
    assert.equal(digest(frozen), generatorDigest);
    assert.equal(digest(DEMO_DATA), generatorDigest);
  });

  test('checks all 144 individual batches, including batches absent from the recent slices', () => {
    for (const input of DEMO_DATA) {
      const [row] = computeDemoSummary([input]).recentRows;
      const runTenths = Math.round(input.runHours * 10);
      const targetTenths = runTenths * input.targetRate;
      assert.equal(row.id, input.id);
      close(row.actualRate, input.units * 10 / runTenths, `${row.id} speed`);
      close(row.variancePct, (input.units * 1000 / targetTenths) - 100, `${row.id} variance`);
      assert.equal(row.isWithinTolerance, input.units * 1000 >= targetTenths * 92, row.id);
    }
  });

  test('returns fewer than ten rows when the input contains fewer than ten batches', () => {
    const summary = computeDemoSummary([fixture(), fixture({ id: 'S-103' }), fixture({ id: 'S-102' })]);
    assert.deepEqual(summary.recentRows.map((row) => row.id), ['S-103', 'S-102', 'S-101']);
  });
});

describe('G05 — Visual precision and the tolerance threshold', () => {
  const formatting = [
    [6.45, '+6.5%'], [-6.45, '-6.5%'], [9.75, '+9.8%'], [-9.75, '-9.8%'],
    [-0.051, '-0.1%'], [-0.05, '-0.1%'], [-0.049, '0.0%'], [-0.001, '0.0%'],
    [-0, '0.0%'], [0, '0.0%'], [0.001, '0.0%'], [0.049, '0.0%'], [0.05, '+0.1%'], [0.051, '+0.1%'],
  ];
  const batchCases = [
    ['S-229', 1427.2727272727273, -4.848484848484849, '-4.8%'],
    ['S-168', 902.5, -9.75, '-9.8%'],
    ['S-111', 1544.4444444444443, 2.962962962962963, '+3.0%'],
    ['S-115', 1320.5882352941178, -11.96078431372549, '-12.0%'],
    ['S-135', 1551.5151515151515, 3.4343434343434343, '+3.4%'],
    ['S-180', 1996.875, -0.15625, '-0.2%'],
    ['S-197', 1912.5, -4.375, '-4.4%'],
  ];
  for (const locale of ['bg', 'en']) {
    const fmt = createDemoFormatters(locale);
    const localize = (value) => locale === 'bg' ? value.replace('.', ',') : value;

    test(`formats signed halfExpand and unsigned zero in ${locale}`, () => {
      for (const [value, expected] of formatting) {
        assert.equal(fmt.variance(value), localize(expected), `${locale} ${value}`);
      }
      assert.equal(fmt.decimal(108.65), localize('108.7'));
      assert.equal(fmt.integer(902.5), '903');
      assert.equal(fmt.integer(0), '0');
      assert.equal(fmt.share(0), localize('0.0%'));
      assert.equal(fmt.wholePercent(MIN_ACCEPTABLE_RATE_RATIO * 100), '92%');
    });

    test(`formats actual generated batches and aggregate percentages in ${locale}`, () => {
      for (const [id, rate, variance, display] of batchCases) {
        const [row] = computeDemoSummary([rowsById.get(id)]).recentRows;
        close(row.actualRate, rate, `${id} rate`);
        close(row.variancePct, variance, `${id} variance`);
        assert.equal(fmt.variance(row.variancePct), localize(display), id);
      }
      const bcl2 = computeDemoSummary(filterDemoData(DEMO_DATA, { period: 'B', group: 'C', line: 'L2' }));
      assert.deepEqual([bcl2.totalUnits, bcl2.totalRunHours, bcl2.weightedRate, bcl2.weightedTarget, bcl2.variancePct],
        [37420, 40, 935.5, 1000, -6.45]);
      assert.equal(fmt.variance(bcl2.variancePct), localize('-6.5%'));
      const a = computeDemoSummary(filterDemoData(DEMO_DATA, { ...all, group: 'A' }));
      const p6 = a.bySubPeriod.find((stat) => stat.subPeriod === 'P6');
      close(p6.variancePct, -0.06072874493927125, 'Group A/P6 variance');
      assert.equal(fmt.variance(p6.variancePct), localize('-0.1%'));
      assert.equal(fmt.variance(computeDemoSummary(DEMO_DATA).variancePct), localize('-2.5%'));
    });
  }

  test('classifies immediately below, at and above 92% before visual rounding', () => {
    assert.equal(MIN_ACCEPTABLE_RATE_RATIO, 0.92);
    for (const [units, expected] of [[0, false], [9199, false], [9200, true], [9201, true], [9999, true], [10000, true], [10500, true]]) {
      const [row] = computeDemoSummary([fixture({ units, runHours: 10 })]).recentRows;
      assert.equal(row.isWithinTolerance, expected, `units ${units}`);
      if (units >= 9199 && units <= 9201) {
        for (const locale of ['bg', 'en']) {
          const fmt = createDemoFormatters(locale);
          assert.equal(fmt.integer(row.actualRate), '920');
          assert.equal(fmt.variance(row.variancePct), locale === 'bg' ? '-8,0%' : '-8.0%');
        }
      }
    }
    const [s149] = computeDemoSummary([rowsById.get('S-149')]).recentRows;
    assert.deepEqual([s149.units, s149.runHours, s149.targetRate, s149.actualRate, s149.variancePct, s149.isWithinTolerance],
      [6440, 3.5, 2000, 1840, -8, true]);
  });

  test('B-R02 — includes exact 92% for fractional hours and excludes genuinely lower values', () => {
    const cases = [
      [2483, 2.7, 1000, false], [2484, 2.7, 1000, true, -8], [2485, 2.7, 1000, true],
      [4047, 4.4, 1000, false], [4048, 4.4, 1000, true, -8], [4049, 4.4, 1000, true],
      [4967, 2.7, 2000, false], [4968, 2.7, 2000, true, -8], [4969, 2.7, 2000, true],
      [8095, 4.4, 2000, false], [8096, 4.4, 2000, true, -8], [8097, 4.4, 2000, true],
      [1517, 1.1, 1500, false], [1518, 1.1, 1500, true, -8], [1519, 1.1, 1500, true],
      [938.3999999999999, 1.02, 1000, false],
      [938.4, 1.02, 1000, true, -8],
      [938.4000000000001, 1.02, 1000, true],
      [9.384e-8, 1.02e-10, 1000, true, -8],
    ];
    const mismatches = [];
    for (const [units, runHours, targetRate, expected, variancePct] of cases) {
      const [row] = computeDemoSummary([fixture({ units, runHours, targetRate })]).recentRows;
      if (variancePct !== undefined) close(row.variancePct, variancePct, `${units} / ${runHours} variance`);
      if (row.isWithinTolerance !== expected) {
        mismatches.push({ units, runHours, targetRate, expected, actual: row.isWithinTolerance });
      }
    }
    assert.deepEqual(mismatches, []);
  });
});

describe('G06 — Zero, missing and inapplicable values', () => {
  test('N01 — an empty result keeps the aggregate shape without derived values', () => {
    const summary = computeDemoSummary([]);
    assert.equal(summary.totalCount, 0);
    assert.equal(summary.recentRows.length, 0);
    assert.equal(summary.byGroup.length, 3);
    assert.equal(summary.bySubPeriod.length, 6);
    assert.deepEqual([summary.weightedRate, summary.weightedTarget, summary.variancePct, summary.setupSharePct], [null, null, null, null]);
  });

  test('N02–N05 — real zeros remain applicable, including -100% and a below-tolerance zero rate', () => {
    const summary = computeDemoSummary([fixture({ units: 0, setupHours: 0 })]);
    const [row] = summary.recentRows;
    assert.deepEqual([summary.totalUnits, summary.weightedRate, summary.variancePct, summary.setupSharePct], [0, 0, -100, 0]);
    assert.deepEqual([row.actualRate, row.variancePct, row.isWithinTolerance], [0, -100, false]);
  });

  test('N06–N09 — setup-only, zero time and zero target each affect only dependent metrics', () => {
    const setups = computeDemoSummary([fixture({ units: 0, runHours: 0 })]);
    assert.deepEqual([setups.totalRunHours, setups.setupSharePct, setups.weightedRate, setups.weightedTarget, setups.variancePct], [0, 100, null, null, null]);
    assert.equal(setups.recentRows[0].isWithinTolerance, null);
    const noTime = computeDemoSummary([fixture({ units: 0, runHours: 0, setupHours: 0 })]);
    assert.equal(noTime.setupSharePct, null);
    assert.equal(noTime.recentRows[0].actualRate, null);
    const noTarget = computeDemoSummary([fixture({ targetRate: 0 })]);
    assert.deepEqual([noTarget.weightedRate, noTarget.weightedTarget, noTarget.variancePct, noTarget.setupSharePct], [1000, null, null, 20]);
    assert.deepEqual([noTarget.recentRows[0].actualRate, noTarget.recentRows[0].variancePct, noTarget.recentRows[0].isWithinTolerance], [1000, null, null]);
  });

  test('N10, N14 — missing and partially invalid times do not produce partial rates', () => {
    const records = [fixture({ units: 10000, runHours: 5 }), fixture({ id: 'S-102', units: 8000, runHours: undefined })];
    const mixed = computeDemoSummary(records);
    assert.deepEqual([mixed.totalCount, mixed.totalUnits, mixed.totalRunHours, mixed.totalSetupHours], [2, 18000, null, 0.5]);
    assert.deepEqual([mixed.weightedRate, mixed.weightedTarget, mixed.variancePct, mixed.setupSharePct], [null, null, null, null]);
    assert.deepEqual([mixed.recentRows[0].actualRate, mixed.recentRows[0].variancePct, mixed.recentRows[0].isWithinTolerance], [null, null, null]);
    assert.equal(mixed.recentRows[1].actualRate, 2000);
    const noSetup = computeDemoSummary([fixture({ setupHours: null })]);
    assert.deepEqual([noSetup.totalSetupHours, noSetup.setupSharePct, noSetup.weightedRate, noSetup.variancePct], [null, null, 1000, 0]);
    const impossibleSpeed = computeDemoSummary([...records.slice(0, 1), fixture({ units: 8000, runHours: 0 })]);
    assert.deepEqual([impossibleSpeed.totalUnits, impossibleSpeed.totalRunHours, impossibleSpeed.weightedRate, impossibleSpeed.variancePct], [18000, 5, null, null]);
  });

  test('N11–N13 — empty included positions have no metrics and excluded categories have no records', () => {
    const sample = [fixture(), fixture({ id: 'S-102', subPeriod: 'P4', period: 'B', group: 'C' })];
    const full = computeDemoSummary(sample);
    const emptyGroup = full.byGroup.find((stat) => stat.group === 'B');
    const emptyPeriod = full.bySubPeriod.find((stat) => stat.subPeriod === 'P2');
    assert.deepEqual([emptyGroup.count, emptyGroup.weightedRate, emptyGroup.weightedTarget, emptyGroup.setupSharePct], [0, null, null, null]);
    assert.deepEqual([emptyPeriod.count, emptyPeriod.period, emptyPeriod.weightedRate, emptyPeriod.weightedTarget, emptyPeriod.variancePct], [0, 'A', null, null, null]);
    const filteredRows = filterDemoData(sample, { period: 'A', group: 'A', line: 'ALL' });
    assert.deepEqual(filteredRows.map((row) => row.id), ['S-101']);
    const filtered = computeDemoSummary(filteredRows);
    assert.deepEqual(filtered.byGroup.map((stat) => stat.count), [1, 0, 0]);
    assert.deepEqual(filtered.bySubPeriod.map((stat) => stat.count), [1, 0, 0, 0, 0, 0]);
  });

  test('N15 — invalid or overflowing inputs never yield nonfinite derived results', () => {
    const fields = ['totalUnits', 'totalRunHours', 'totalSetupHours', 'weightedRate', 'weightedTarget', 'variancePct', 'setupSharePct'];
    const invalidFields = {
      units: ['totalUnits', 'weightedRate', 'variancePct'],
      runHours: ['totalRunHours', 'weightedRate', 'weightedTarget', 'variancePct', 'setupSharePct'],
      setupHours: ['totalSetupHours', 'setupSharePct'],
      targetRate: ['weightedTarget', 'variancePct'],
    };
    for (const [input, unavailable] of Object.entries(invalidFields)) {
      for (const value of [-1, NaN, Infinity, undefined, null]) {
        const label = `${input}=${value}`;
        const summary = computeDemoSummary([fixture({ [input]: value })]);
        for (const field of fields) {
          if (unavailable.includes(field)) assert.equal(summary[field], null, `${label} ${field}`);
          else assert.ok(Number.isFinite(summary[field]), `${label} ${field}`);
        }
        const [row] = summary.recentRows;
        if (input === 'setupHours') assert.equal(row.isWithinTolerance, true, label);
        else assert.equal(row.isWithinTolerance, null, label);
      }
    }
    const mixedTargets = computeDemoSummary([fixture(), fixture({ id: 'S-102', targetRate: 0 })]);
    assert.deepEqual([mixedTargets.weightedRate, mixedTargets.weightedTarget, mixedTargets.variancePct], [1000, null, null]);
    const overflowRate = computeDemoSummary([fixture({ units: Number.MAX_VALUE, runHours: 0.1 })]);
    assert.equal(overflowRate.weightedRate, null);
    assert.equal(overflowRate.recentRows[0].actualRate, null);
    const overflowTarget = computeDemoSummary([fixture({ runHours: 2, targetRate: Number.MAX_VALUE })]);
    assert.equal(overflowTarget.weightedTarget, null);
    assert.equal(overflowTarget.recentRows[0].isWithinTolerance, null);
    for (const locale of ['bg', 'en']) {
      const fmt = createDemoFormatters(locale);
      for (const input of [null, undefined, NaN, Infinity, -Infinity]) {
        for (const formatter of [fmt.integer, fmt.decimal, fmt.share, fmt.variance]) {
          assert.equal(formatter(input), '—');
        }
      }
    }
  });
});

describe('G07 — Static management insight', () => {
  const line1 = DEMO_DATA.filter((row) => row.group === 'C' && row.line === 'L1');
  const line2 = DEMO_DATA.filter((row) => row.group === 'C' && row.line === 'L2');
  const summary1 = computeDemoSummary(line1);
  const summary2 = computeDemoSummary(line2);

  test('MI-01 — uses Group C across both periods, with the expected primary aggregates', () => {
    for (const [rows, units, runTenths, setupHundredths] of [[line1, 79550, 799, 2493], [line2, 76560, 841, 3088]]) {
      assert.equal(rows.length, 24);
      for (const period of periods) assert.equal(rows.filter((row) => row.period === period).length, 12);
      assert.deepEqual(primaryTotals(rows), { units, runTenths, setupHundredths, targetTenths: runTenths * 1000 });
    }
  });

  test('MI-02 — uses weighted rates and Line 01 as the comparison base', () => {
    close(summary1.weightedRate, 995.6195244055069, 'L1 speed');
    close(summary2.weightedRate, 910.3448275862069, 'L2 speed');
    const difference = (summary2.weightedRate / summary1.weightedRate - 1) * 100;
    close(difference, -8.56498840460348, 'relative change');
    close(difference, (76560 * 799 / (79550 * 841) - 1) * 100, 'integer ratio check');
    assert.ok(difference < 0);
  });

  test('MI-03 — converts setup hours to minutes and compares average minutes per batch', () => {
    close(summary1.totalSetupHours * 60, 1495.8, 'L1 total minutes');
    close(summary2.totalSetupHours * 60, 1852.8, 'L2 total minutes');
    const minutes1 = summary1.totalSetupHours * 60 / summary1.totalCount;
    const minutes2 = summary2.totalSetupHours * 60 / summary2.totalCount;
    close(minutes1, 62.325, 'L1 mean');
    close(minutes2, 77.2, 'L2 mean');
    close(minutes2 - minutes1, 14.875, 'extra minutes per batch');
    assert.ok(minutes2 > minutes1);
  });

  test('MI-04 — the live BG and EN dictionaries state the rounded quantities, direction and scope', () => {
    const rateDifference = (summary2.weightedRate / summary1.weightedRate - 1) * 100;
    const extraMinutes = (summary2.totalSetupHours - summary1.totalSetupHours) * 60 / 24;
    const publicText = (locale) => {
      const { before, highlight1, middle, highlight2, after } = content[locale].demo.insight.text;
      return `${before}${highlight1}${middle}${highlight2}${after}`
        .normalize('NFKC').replace(/\s+/gu, ' ').toLowerCase();
    };
    const bg = publicText('bg');
    const en = publicText('en');
    const bgRate = bg.match(/(\d+,\d)\s*%\s+по-ниска\s+претеглена\s+скорост/u);
    const enRate = en.match(/(\d+\.\d)\s*%\s+lower\s+weighted\s+production\s+rate/u);
    const bgMinutes = bg.match(/около\s+(\d+)\s+минути\s+повече\s+за\s+настройка\s+на\s+партида/u);
    const enMinutes = en.match(/approximately\s+(\d+)\s+additional\s+minutes\s+of\s+setup\s+per\s+batch/u);
    assert.equal(bgRate?.[1], createDemoFormatters('bg').decimal(Math.abs(rateDifference)));
    assert.equal(enRate?.[1], createDemoFormatters('en').decimal(Math.abs(rateDifference)));
    assert.equal(bgMinutes?.[1], createDemoFormatters('bg').integer(extraMinutes));
    assert.equal(enMinutes?.[1], createDemoFormatters('en').integer(extraMinutes));
    assert.match(bg, /двата\s+периода.*група\s+c.*линия\s+02.*по-ниска.*повече.*спрямо\s+линия\s+01/u);
    assert.match(en, /both\s+periods.*line\s+02.*lower.*group\s+c.*additional.*compared\s+with\s+line\s+01/u);
  });
});
