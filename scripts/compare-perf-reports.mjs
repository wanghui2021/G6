#!/usr/bin/env node

import { readFile } from 'node:fs/promises';

const [baselinePath, candidatePath] = process.argv.slice(2);

if (!baselinePath || !candidatePath) {
  console.error('Usage: node scripts/compare-perf-reports.mjs <baseline.json> <candidate.json>');
  process.exit(1);
}

const [baseline, candidate] = await Promise.all(
  [baselinePath, candidatePath].map(async (path) => JSON.parse(await readFile(path, 'utf8'))),
);

const environment = (report) => ({
  browser: report.client?.match(/(?:Chrome|Chromium)\/([\d.]+)/)?.[1] || 'unknown',
  cpu: report.device?.cpu?.brand || 'unknown',
});

const baselineEnvironment = environment(baseline);
const candidateEnvironment = environment(candidate);

if (JSON.stringify(baselineEnvironment) !== JSON.stringify(candidateEnvironment)) {
  console.error(
    `Warning: environment differs (baseline: ${baselineEnvironment.browser}, ${baselineEnvironment.cpu}; candidate: ${candidateEnvironment.browser}, ${candidateEnvironment.cpu}).`,
  );
}

const measurements = (report) => {
  const results = new Map();

  for (const [test, result] of Object.entries(report.reports || {})) {
    if (result.status !== 'passed') continue;

    for (const measurement of result.time || []) {
      results.set(`${test} / ${measurement.key}`, measurement);
    }
  }

  return results;
};

const baselineMeasurements = measurements(baseline);
const candidateMeasurements = measurements(candidate);
const missingMeasurements = [...baselineMeasurements.keys()].filter((name) => !candidateMeasurements.has(name));
const rows = [...baselineMeasurements.entries()]
  .filter(([name]) => candidateMeasurements.has(name))
  .map(([name, before]) => {
    const after = candidateMeasurements.get(name);
    const change = ((after.median - before.median) / before.median) * 100;
    const reliability = before.reliable && after.reliable ? '' : ' (low confidence)';

    return {
      name,
      baseline: before.median,
      candidate: after.median,
      change,
      reliability,
    };
  });

if (rows.length === 0) {
  console.error('No matching benchmark measurements found in the reports.');
  process.exit(1);
}

if (missingMeasurements.length > 0) {
  console.error(`Warning: candidate is missing ${missingMeasurements.length} baseline measurement(s).`);
}

console.log('| Benchmark | Baseline (ms) | Candidate (ms) | Change |');
console.log('| --- | ---: | ---: | ---: |');
for (const row of rows) {
  console.log(
    `| ${row.name}${row.reliability} | ${row.baseline.toFixed(2)} | ${row.candidate.toFixed(2)} | ${row.change > 0 ? '+' : ''}${row.change.toFixed(1)}% |`,
  );
}
