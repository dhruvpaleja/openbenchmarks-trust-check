"""trust_check.py: re-read an Openbenchmarks API board the way an agent would, and flag
anything an agent should not repeat: winners from tiny samples, zero latencies, stale or
partial syncs. Then recompute the board with a minimum-sample rule and its Pareto frontier.

Usage: python trust_check.py speech-to-text-benchmark-by-coval > out.json
"""
import json, sys, urllib.request
from datetime import datetime, timezone

MIN_SAMPLES = 1000  # rows below this are shown, never ranked
API = "https://openbenchmarks.com/api/benchmarks"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "trust-check"})
    return json.loads(urllib.request.urlopen(req, timeout=40).read())


def main(slug):
    index = get(API)
    board = get(f"{API}/{slug}")
    meta = next(b for b in index["benchmarks"] if b["slug"] == slug)
    g = lambda r, k, f: (r.get(k) or {}).get(f)
    rows = [{"provider": r["provider"], "model": r["model"], "rank": r["rank"],
             "latency_p50": g(r, "latency", "p50"), "latency_p95": g(r, "latency", "p95"),
             "wer": g(r, "wer", "avg"), "samples": g(r, "latency", "samples") or 0} for r in board["results"]]
    samples = sorted(r["samples"] for r in rows if r["samples"])
    typical = samples[len(samples) // 2]
    synced = datetime.fromisoformat(board["last_synced"].replace("Z", "+00:00"))
    age = (datetime.now(timezone.utc) - synced).days
    flags = []
    for r in rows:
        if r["samples"] and r["samples"] < MIN_SAMPLES:
            flags.append({"row": f'{r["provider"]} {r["model"]}', "rank": r["rank"],
                          "why": f'{r["samples"]} sample(s) vs a typical {typical}'})
        if r["latency_p50"] == 0:
            flags.append({"row": f'{r["provider"]} {r["model"]}', "rank": r["rank"], "why": "median latency of exactly 0 ms"})
    for name, w in (meta.get("winners") or {}).items():
        hit = next((r for r in rows if r["provider"] == w.get("provider") and r["model"] == w.get("model")), None)
        if hit and hit["samples"] < MIN_SAMPLES:
            flags.append({"row": f'index winner "{name}"', "why": f'{w["provider"]} {w["model"]} rests on {hit["samples"]} sample(s)'})
    if board["provenance"].get("status") != "SUCCEEDED":
        flags.append({"row": "sync", "why": f'last run status {board["provenance"].get("status")}'})
    if age > 7:
        flags.append({"row": "sync", "why": f"data last synced {age} days ago, index says updated {index['last_updated'][:10]}"})

    ok = [r for r in rows if r["samples"] >= MIN_SAMPLES and r["latency_p50"] and r["wer"] is not None]
    front = [a for a in ok if not any(b["latency_p50"] <= a["latency_p50"] and b["wer"] <= a["wer"] and b is not a
                                      and (b["latency_p50"] < a["latency_p50"] or b["wer"] < a["wer"]) for b in ok)]
    fastest = min(ok, key=lambda r: r["latency_p50"])
    accurate = min(ok, key=lambda r: r["wer"])
    return {"slug": slug, "checked": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
            "last_synced": board["last_synced"], "sync_status": board["provenance"].get("status"),
            "min_samples": MIN_SAMPLES, "typical_samples": typical, "rows": rows, "flags": flags,
            "frontier": sorted([f'{r["provider"]} {r["model"]}' for r in front]),
            "winners_with_min_samples": {"lowest_median_latency": fastest, "lowest_word_error_rate": accurate},
            "winners_in_api_index": meta.get("winners")}


if __name__ == "__main__":
    json.dump(main(sys.argv[1] if len(sys.argv) > 1 else "speech-to-text-benchmark-by-coval"), sys.stdout, indent=1)
