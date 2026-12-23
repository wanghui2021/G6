# Renderer migration benchmarks

Run the G6 performance suite from `packages/g6`:

```sh
../../node_modules/.bin/perf
```

The renderer migration cases in `native-renderer.perf.ts` measure first render
for deterministic graphs with 1,000 and 5,000 nodes, labels, and 999/4,999
edges. The committed `perf-report/native-renderer-baseline.json` records the
pre-migration medians from three iterations on Headless Chrome 161.0.8219.4.
The benchmark runs in a shared one-vCPU container, so use the same runner and
browser for candidate measurements and treat the values as directional.

Compare two iperf JSON reports with:

```sh
node scripts/compare-perf-reports.mjs <baseline.json> <candidate.json>
```

Negative percentage changes indicate a faster candidate. The comparison warns
when browser or CPU metadata differs and marks unreliable measurements.
