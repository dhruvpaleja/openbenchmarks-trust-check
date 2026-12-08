# Openbenchmarks trust check

A job sample by Dhruv Paleja for Openbenchmarks' Founding GTM role. Not Openbenchmarks' site, not affiliated.

Live page: https://dhruvpaleja.github.io/openbenchmarks-trust-check/

## What it is

- `tools/trust_check.py` reads one board from the public API (`/api/benchmarks` and `/api/benchmarks/<slug>`) the way an agent would and flags:
  - rows with fewer than 1,000 runs;
  - medians of exactly 0 ms;
  - index "winners" that rest on thin rows;
  - syncs that are PARTIAL or older than 7 days.
- It then recomputes the winners and the speed-vs-errors frontier with that floor.
- `tools/stt_check.json` is the real output for the speech-to-text board (by Coval).
- The page (Vite + React + Tailwind) shows that output as a chart, the five flags, a proposed shape for the index, and three post drafts.

```
python tools/trust_check.py speech-to-text-benchmark-by-coval > tools/stt_check.json
```

Data belongs to Coval, mirrored by Openbenchmarks. Fonts (STIX Two Text, Latin Modern Mono) are open-licensed. The mark is Openbenchmarks', used only so the sample fits their look.
