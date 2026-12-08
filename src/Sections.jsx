import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal, Arrow, easeOut } from "./motion.jsx";
import { CHECK, ROWS, FLOOR, FRONTIER, FAST, ACC, SHOTS, FLAGS, POSTS, ROLE, PAGE, API, REPO, MAIL } from "./data.js";

const fmt = (n, d = 1) => (n == null ? "–" : Number(n).toFixed(d));
const short = (id) => id.replace("assemblyai", "AssemblyAI").replace("baseten", "Baseten").replace("reson8", "Reson8").replace("together", "Together");

export function Strip() {
  return (
    <div className="mono fixed inset-x-0 top-0 z-50 bg-ink px-4 py-2 text-center text-[11.5px] uppercase tracking-wider text-paper">
      <span className="sm:hidden">Job sample by Dhruv Paleja · not Openbenchmarks' site</span>
      <span className="hidden sm:inline">A job sample by Dhruv Paleja for the Founding GTM role · not Openbenchmarks' site, not affiliated · built from the public API</span>
    </div>
  );
}

export function Nav() {
  const links = [["#chart", "Board"], ["#check", "Flags"], ["#kit", "Posts"], ["#contact", "Contact"]];
  return (
    <header className="fixed inset-x-0 top-8 z-40 border-b border-rule bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-3 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5">
          <img src="./img/mark.svg" alt="" className="h-6 w-6" />
          <span className="text-[17px] font-semibold tracking-[-0.02em]">Openbenchmarks</span>
          <span className="mono hidden text-[12px] uppercase text-gray2 sm:inline">/ trust check</span>
        </a>
        <nav className="mono flex gap-4 text-[12px] uppercase text-gray sm:gap-7">
          {links.map(([h, t], i) => <a key={h} href={h} className={`hover:text-ink ${i < 2 ? "hidden sm:inline" : ""}`}>{t}</a>)}
        </nav>
      </div>
    </header>
  );
}

export function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section aria-label="Openbenchmarks pages I read" className="overflow-hidden border-b border-rule bg-paper2 py-7">
      <div className="marq flex w-max gap-6">
        {row.map((s, k) => (
          <figure key={k} className="w-[250px] shrink-0 sm:w-[330px]">
            <img src={`./img/${s.src}`} alt={`${s.cap} page`} loading="lazy" className="aspect-[16/10] w-full border border-rule object-cover object-top" />
            <figcaption className="mono mt-2 text-[12px] uppercase text-gray">[{String(k % SHOTS.length).padStart(2, "0")}] {s.cap}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Label({ n, children }) {
  return <p className="mono text-[13px] uppercase"><span className="text-bronze">[{n}]</span> <span className="text-gray">{children}</span></p>;
}

/* ---------- the board ---------- */
const DIMS = {
  wide: { W: 800, H: 470, L: 58, R: 22, T: 22, B: 52, fs: 12, xt: [0, 200, 400, 600, 800] },
  narrow: { W: 400, H: 440, L: 40, R: 14, T: 28, B: 50, fs: 12.5, xt: [0, 400, 800] },
};
const XMAX = 850, YMAX = 8;
const rad = (s, k) => (2.2 + Math.sqrt(s) / 11) * k;

function useNarrow() {
  const q = "(max-width: 639px)";
  const [n, setN] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setN(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return n;
}

export function Chart() {
  const [mode, setMode] = useState("agent");
  const [hover, setHover] = useState(null);
  const agent = mode === "agent";
  const narrow = useNarrow();
  const { W, H, L, R, T, B, fs, xt } = narrow ? DIMS.narrow : DIMS.wide;
  const k = narrow ? 0.7 : 1;
  const sx = (v) => L + (Math.min(v, XMAX) / XMAX) * (W - L - R);
  const sy = (v) => T + (1 - Math.min(v, YMAX) / YMAX) * (H - T - B);
  const pts = ROWS.filter((r) => r.samples > 0);
  const kept = (r) => r.samples >= FLOOR && r.latency_p50 > 0;
  const front = useMemo(() => pts.filter((r) => FRONTIER.has(r.id)).sort((a, b) => a.latency_p50 - b.latency_p50), [pts]);
  const crown = agent ? [{ r: pts.find((r) => r.rank === 1), t: "“fastest”, per the API" }]
    : [{ r: pts.find((r) => r.id === `${FAST.provider} ${FAST.model}`), t: "fastest, with real volume" }, { r: pts.find((r) => r.id === `${ACC.provider} ${ACC.model}`), t: "fewest errors" }];
  const tip = hover && pts.find((r) => r.id === hover);
  return (
    <section id="chart" className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <Label n="01">The board</Label>
        <h2 className="kin mt-4 max-w-4xl text-[clamp(2.2rem,5.4vw,4.5rem)]">Same thirty rows. <span className="italic text-gray2">Two answers.</span></h2>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-gray">Every dot is a model from your speech-to-text API: left is faster, lower makes fewer mistakes, and dot size is how many runs it has. Flip between reading it like an agent and reading it with a {FLOOR.toLocaleString()}-run floor.</p>
      </Reveal>

      <Reveal delay={0.1} className="mt-10">
        <div role="tablist" aria-label="How to read the board" className="mono inline-grid grid-cols-2 border border-ink text-[12.5px] uppercase">
          {[["agent", "Read like an agent"], ["floor", `${FLOOR.toLocaleString()}-run floor`]].map(([k, t]) => (
            <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)}
              className={`px-4 py-2.5 transition-colors ${mode === k ? "bg-ink text-paper" : "text-ink hover:bg-paper2"}`}>{t}</button>
          ))}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px] [&>*]:min-w-0">
          <div className="relative border border-rule bg-paper p-2 sm:p-4">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Scatter of speech-to-text models: median latency against word error rate">
              {[0, 2, 4, 6, 8].map((v) => (
                <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="#dcd9ce" /><text x={L - 10} y={sy(v) + 4} textAnchor="end" className="mono" fontSize={fs} fill="#86837a">{v}%</text></g>
              ))}
              {xt.map((v) => (
                <g key={v}><line x1={sx(v)} x2={sx(v)} y1={T} y2={H - B} stroke="#dcd9ce" strokeDasharray="2 4" /><text x={sx(v)} y={H - B + 20} textAnchor="middle" className="mono" fontSize={fs} fill="#86837a">{v} ms</text></g>
              ))}
              <text x={W - R} y={H - 8} textAnchor="end" className="mono" fontSize={fs} fill="#56544c">{narrow ? "median latency →" : "median time to final words →"}</text>
              <text x={L} y={T - 6} className="mono" fontSize={fs} fill="#56544c">↓ word error rate</text>

              <AnimatePresence>
                {!agent && (
                  <motion.polyline key="front" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1, ease: easeOut }}
                    points={front.map((r) => `${sx(r.latency_p50)},${sy(r.wer)}`).join(" ")} fill="none" stroke="#a15c10" strokeWidth="2" />
                )}
              </AnimatePresence>

              {pts.map((r) => {
                const ghost = !agent && !kept(r);
                const off = r.wer > YMAX;
                const cx = sx(r.latency_p50), cy = off ? T + 4 : sy(r.wer);
                const isTop = agent && r.rank === 1;
                return (
                  <g key={r.id} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)} onClick={() => setHover(r.id)} style={{ cursor: "pointer" }}>
                    <motion.circle cx={cx} cy={cy} initial={false} animate={{ r: isTop ? 7 : rad(r.samples, k), opacity: ghost ? 0.18 : 1 }} transition={{ duration: 0.6, ease: easeOut }}
                      fill={isTop ? "#b3261e" : FRONTIER.has(r.id) && !agent ? "#a15c10" : "#16150f"} fillOpacity={isTop ? 1 : 0.78} stroke={hover === r.id ? "#a15c10" : "none"} strokeWidth="3" />
                    {off && <text x={cx + 12} y={cy + 4} className="mono" fontSize={fs - 1} fill={ghost ? "#c9c6bb" : "#b3261e"}>↑ {fmt(r.wer, 0)}% errors</text>}
                    <circle cx={cx} cy={cy} r="14" fill="transparent" />
                  </g>
                );
              })}

              {!narrow && crown.map(({ r, t }, i) => r && (
                <motion.g key={mode + i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.15, duration: 0.6 }}>
                  <line x1={sx(r.latency_p50)} y1={r.wer > YMAX ? T + 4 : sy(r.wer)} x2={sx(r.latency_p50) + 70} y2={(r.wer > YMAX ? T + 4 : sy(r.wer)) + (agent ? 84 : 60 + i * 40)} stroke={agent ? "#b3261e" : "#a15c10"} />
                  <text x={sx(r.latency_p50) + 74} y={(r.wer > YMAX ? T + 4 : sy(r.wer)) + (agent ? 88 : 64 + i * 40)} fontSize="15" fontStyle="italic" fill={agent ? "#b3261e" : "#8a5a24"}>{t}: {short(r.id)}</text>
                </motion.g>
              ))}
            </svg>
            {tip && (
              <div className="mono pointer-events-none absolute right-3 top-3 border border-ink bg-paper px-3 py-2 text-[12px] leading-relaxed">
                <b>{short(tip.id)}</b><br />{fmt(tip.latency_p50)} ms · {fmt(tip.wer, 2)}% errors<br />{tip.samples.toLocaleString()} run{tip.samples === 1 ? "" : "s"}{tip.samples < FLOOR ? " · below floor" : ""}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={mode} initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: easeOut }}
              className="border-t border-ink pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              {agent ? (
                <>
                  <p className="text-[24px] font-semibold leading-tight tracking-[-0.02em]">An agent picks the red dot.</p>
                  <p className="mt-4 text-[16px] leading-relaxed text-gray">It is rank 1 in the API, it is the index's named winner, and it is the smallest dot on the chart: one run, 0 ms, and {fmt(ROWS[0].wer, 0)}% of words wrong. Hover or tap any dot to see its runs.</p>
                </>
              ) : (
                <>
                  <p className="text-[24px] font-semibold leading-tight tracking-[-0.02em]">The honest answer is a line, not a dot.</p>
                  <ul className="mt-4 space-y-3 text-[16px] leading-relaxed text-gray">
                    <li><b className="text-ink">Fastest:</b> {short(`${FAST.provider} ${FAST.model}`)}, {fmt(FAST.latency_p50)} ms, {FAST.samples.toLocaleString()} runs.</li>
                    <li><b className="text-ink">Fewest errors:</b> {short(`${ACC.provider} ${ACC.model}`)}, {fmt(ACC.wer, 2)}%.</li>
                    <li><b className="text-ink">On the bronze line:</b> {CHECK.frontier.map(short).join(", ")}. Nothing beats them on both.</li>
                  </ul>
                </>
              )}
              <p className="mono mt-6 text-[11.5px] uppercase leading-relaxed text-gray2">Data: {API.replace("https://", "")}/{CHECK.slug} · synced {CHECK.last_synced.slice(0, 10)} · read {CHECK.checked}. Your page, pulled later, has more models and a frontier of five.</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- the check ---------- */
const PROPOSED = `"lowest_median_latency": {
  "provider": "baseten",
  "model": "qwen3-asr-1.7b",
  "median_ms": 20.6,
  "samples": 3191
},
"min_samples": 1000,
"excluded": [{ "model": "together/whisper-large-v3",
               "samples": 1, "reason": "below min_samples" }],
"data_synced": "2026-11-06",
"sync_status": "PARTIAL"`;

const EXCERPT = `for r in rows:
    if r["samples"] < MIN_SAMPLES:
        flag(r, f'{r["samples"]} run(s) vs a typical {typical}')
    if r["latency_p50"] == 0:
        flag(r, "median latency of exactly 0 ms")
for name, w in index_winners.items():
    if samples_of(w) < MIN_SAMPLES:
        flag(name, "winner rests on a thin row")`;

export function Check() {
  return (
    <section id="check" className="border-y border-rule bg-paper2">
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal>
          <Label n="02">The trust check</Label>
          <h2 className="kin mt-4 max-w-4xl text-[clamp(2.2rem,5.4vw,4.5rem)]">Five things an agent shouldn't repeat.</h2>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-gray">This is the real output of a 60-line script that reads your API the way a model does. It ran on {CHECK.checked}.</p>
        </Reveal>
        <ol className="mt-12 border-t border-ink">
          {FLAGS.map((f, i) => (
            <Reveal key={f.k} delay={i * 0.05}>
              <li className="grid gap-2 border-b border-rule py-6 sm:grid-cols-[90px_1fr_1.4fr] sm:gap-8">
                <span className="mono text-[13px] text-bronze">[{f.k}]</span>
                <p className="text-[22px] font-semibold leading-snug tracking-[-0.02em]">{f.t}</p>
                <p className="text-[16.5px] leading-relaxed text-gray">{f.d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
        <div className="mt-14 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal>
            <p className="mono text-[12px] uppercase text-gray">trust_check.py · the core</p>
            <pre className="mono mt-3 overflow-x-auto border border-ink bg-ink p-5 text-[12.5px] leading-[1.7] text-paper">{EXCERPT}</pre>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mono text-[12px] uppercase text-gray">What the index could say instead</p>
            <pre className="mono mt-3 overflow-x-auto border border-ink bg-paper p-5 text-[12.5px] leading-[1.7] text-ink">{PROPOSED}</pre>
          </Reveal>
        </div>
        <Reveal><p className="mt-6 max-w-3xl text-[16.5px] leading-relaxed text-gray">Three small fields: the run count next to every winner, the floor you used, and the rows you left out with the reason. Your page already makes these calls; this puts them where agents can read them. The checker runs on every board in <a href={API} className="underline underline-offset-2">the index</a>, so it could gate a sync before it ships.</p></Reveal>
      </div>
    </section>
  );
}

/* ---------- content kit ---------- */
export function Kit() {
  const [id, setId] = useState(POSTS[0].id);
  const [copied, setCopied] = useState(false);
  const p = POSTS.find((x) => x.id === id);
  const copy = async () => {
    try { await navigator.clipboard.writeText(p.text); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); }
  };
  return (
    <section id="kit" className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <Label n="03">The posts</Label>
        <h2 className="kin mt-4 max-w-4xl text-[clamp(2.2rem,5.4vw,4.5rem)]">One board, three places, <span className="italic text-ember">ready to post.</span></h2>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-gray">Written for after the floor ships. The names come from the API today; boards move weekly, so refresh them before posting.</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr] [&>*]:min-w-0">
        <div className="flex gap-0 border-ink lg:flex-col lg:border-l">
          {POSTS.map((x) => (
            <button key={x.id} onClick={() => { setId(x.id); setCopied(false); }}
              className={`flex-1 border-b-2 px-3 lg:flex-none py-3 text-left transition-colors lg:-ml-px lg:border-b-0 lg:border-l-2 lg:px-5 ${id === x.id ? "border-ember text-ink" : "border-transparent text-gray hover:text-ink"}`}>
              <span className="block text-[18px] font-semibold tracking-[-0.01em]">{x.label}</span>
              <span className="mono block text-[11.5px] uppercase text-gray2">{x.note}</span>
            </button>
          ))}
        </div>
        <div className="border border-ink bg-paper">
          <div className="flex items-center justify-between border-b border-ink px-5 py-3">
            <span className="mono text-[12px] uppercase text-gray">{p.label} · draft</span>
            <button onClick={copy} className="mono text-[12px] uppercase text-ember hover:text-ink">{copied ? "Copied ✓" : "Copy text"}</button>
          </div>
          <AnimatePresence mode="wait">
            <motion.pre key={p.id} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
              className="whitespace-pre-wrap p-5 font-serif text-[17px] leading-relaxed sm:p-7">{p.text}</motion.pre>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- role + about ---------- */
export function Role() {
  return (
    <section className="border-t border-rule bg-paper2">
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-28">
        <Reveal>
          <Label n="04">The role, line by line</Label>
          <h2 className="kin mt-4 max-w-3xl text-[clamp(2rem,4.6vw,3.8rem)]">What your Founding GTM post asks for, and where it is on this page.</h2>
        </Reveal>
        <div className="mt-10 border-t border-ink">
          {ROLE.map(([a, b], i) => (
            <Reveal key={a} delay={i * 0.04}>
              <div className="grid gap-2 border-b border-rule py-5 sm:grid-cols-[1fr_1.5fr] sm:gap-10">
                <p className="text-[19px] font-semibold tracking-[-0.01em]">{a}</p>
                <p className="text-[16.5px] leading-relaxed text-gray">{b}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-14 grid gap-8 md:grid-cols-2 [&>*]:min-w-0">
            <div>
              <p className="mono text-[12px] uppercase text-gray">Who made this</p>
              <p className="mt-3 text-[17px] leading-relaxed text-gray"><b className="text-ink">Dhruv Paleja</b>, 20, Mumbai. Four years of SEO and five years building for the web. At Soul Yatri I built the Jyotish app that 5,000 astrologers use. Remote, and I can join immediately.</p>
            </div>
            <div>
              <p className="mono text-[12px] uppercase text-gray">What I didn't do</p>
              <p className="mt-3 text-[17px] leading-relaxed text-gray">I only checked the speech-to-text board in depth; text-to-speech looked healthy at a glance. I didn't contact Coval or any provider, and nothing here changes your site. The 1,000-run floor is my pick; yours may differ.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Final() {
  return (
    <section id="contact" className="grid-bg border-t border-ink">
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal>
          <h2 className="kin max-w-[16ch] text-[clamp(2.6rem,7vw,6rem)]">Let the agents say <span className="italic text-ember">“it depends”</span> too.</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={MAIL} className="btn bg-ink text-paper hover:bg-ink2">chindhru@gmail.com <Arrow className="h-4 w-4" /></a>
            <a href={REPO} className="btn text-ink hover:bg-paper">The checker on GitHub</a>
            <a href={PAGE} className="btn text-ink hover:bg-paper">Your board</a>
          </div>
          <p className="mono mt-12 text-[11.5px] uppercase leading-relaxed text-gray2">Not Openbenchmarks' site · fonts and mark from openbenchmarks.com for fit · data © Coval via Openbenchmarks · noindex</p>
        </Reveal>
      </div>
    </section>
  );
}
