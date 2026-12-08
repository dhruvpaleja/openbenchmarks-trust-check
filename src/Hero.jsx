import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { easeOut, Arrow } from "./motion.jsx";
import { CHECK, AGENT_WIN, PAGE } from "./data.js";

const JSON_LINES = [
  ['"slug"', '"speech-to-text-benchmark-by-coval"'],
  ['"last_synced"', `"${CHECK.last_synced.slice(0, 10)}"`, "stale"],
  ['"winners"', "{"],
  ['  "lowest_median_latency"', "{"],
  ['    "provider"', `"${AGENT_WIN.provider}"`],
  ['    "model"', `"${AGENT_WIN.model}"`],
  ['    "median_ms"', `${AGENT_WIN.median_ms}`, "flag"],
  ['    "samples"', "1", "flag", "  // read from the board"],
];

function Typed() {
  const reduce = useReducedMotion();
  const full = JSON_LINES.length;
  const [n, setN] = useState(reduce ? full : 0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setN((v) => (v >= full ? v : v + 1)), 380);
    return () => clearInterval(id);
  }, [reduce, full]);
  return (
    <pre className="mono overflow-x-auto text-[12.5px] leading-[1.75] sm:text-[13.5px]">
      <span className="text-gray2">GET /api/benchmarks</span>{"\n"}
      {JSON_LINES.slice(0, n).map(([k, v, tag, c], i) => (
        <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="block">
          <span className="text-gray">{k}</span>: <span className={tag === "flag" ? "bg-flag/10 px-1 font-bold text-flag" : tag === "stale" ? "text-ember" : "text-ink"}>{v}</span>
          {c && <span className="text-gray2">{c}</span>}
        </motion.span>
      ))}
      <span className="caret inline-block h-[1.1em] w-[0.55em] translate-y-[3px] bg-ink" />
    </pre>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yTitle = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const yPanel = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const words1 = "Your page won't crown a winner.".split(" ");
  const words2 = "Your API just did.".split(" ");
  const w = (word, i, base, cls = "") => (
    <motion.span key={base + i} className={`mr-[0.22em] inline-block ${cls}`}
      initial={{ opacity: 0, y: "0.5em", filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 1, delay: 0.15 + (base + i) * 0.07, ease: easeOut }}>{word}</motion.span>
  );
  return (
    <section ref={ref} className="grid-bg relative overflow-hidden border-b border-rule">
      <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-24">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
          className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] uppercase text-gray">
          <span className="inline-flex items-center gap-2 border border-bronze px-2 py-1 text-bronze"><i className="blip h-1.5 w-1.5 bg-ember" />Live read · {CHECK.checked}</span>
          <span>[00] Speech-to-text, read the way an agent reads it</span>
        </motion.p>
        <motion.h1 style={{ y: yTitle }} className="kin mt-8 max-w-[15ch] text-[clamp(2.9rem,8.4vw,7.6rem)]">
          {words1.map((x, i) => w(x, i, 0))}
          <br className="hidden sm:block" />
          {words2.map((x, i) => w(x, i, words1.length, "italic text-ember"))}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.9, ease: easeOut }}
          className="mt-8 max-w-[40rem] text-[clamp(1.08rem,1.6vw,1.3rem)] leading-relaxed text-gray">
          Your speech-to-text page routes people by what they need and flags thin rows. The JSON that agents read names a “fastest” model that was timed once, at 0 ms. I built a small checker that catches this, a chart that shows the honest answer, and the posts I would ship with it.
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }} className="mt-9 flex flex-wrap gap-3">
          <a href="#chart" className="btn bg-ink text-paper hover:bg-ink2">See the board <Arrow className="h-4 w-4" /></a>
          <a href="#check" className="btn text-ink hover:bg-paper2">The five flags</a>
        </motion.div>

        <motion.div style={{ y: yPanel }} initial={{ opacity: 0, y: 30, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, delay: 0.6, ease: easeOut }}
          className="mt-14 grid border border-ink bg-paper md:grid-cols-2 [&>*]:min-w-0">
          <div className="border-b border-ink p-5 sm:p-7 md:border-b-0 md:border-r">
            <p className="mono text-[12px] uppercase text-gray2">For people · <a href={PAGE} className="underline underline-offset-2">the page</a></p>
            <p className="mt-5 text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em]">“There is no single ‘best’.”</p>
            <p className="mt-4 text-[16px] leading-relaxed text-gray">Then it routes by constraint, shows the five models on the speed-vs-errors frontier, and puts a † next to rows with too few runs.</p>
            <p className="mono mt-6 text-[12px] text-bronze">verdict: it depends ✓</p>
          </div>
          <div className="bg-paper2 p-5 sm:p-7">
            <p className="mono text-[12px] uppercase text-gray2">For agents · the API</p>
            <div className="mt-4"><Typed /></div>
            <p className="mono mt-3 text-[12px] text-flag">verdict: together whisper-large-v3, 0 ms ✗</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
