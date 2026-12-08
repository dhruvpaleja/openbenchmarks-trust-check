import check from "./stt_check.json";

export const CHECK = check;
export const ROWS = check.rows.map((r) => ({ ...r, id: `${r.provider} ${r.model}` }));
export const FLOOR = check.min_samples;
export const FRONTIER = new Set(check.frontier);
export const FAST = check.winners_with_min_samples.lowest_median_latency;
export const ACC = check.winners_with_min_samples.lowest_word_error_rate;
export const AGENT_WIN = check.winners_in_api_index.lowest_median_latency;

export const PAGE = "https://openbenchmarks.com/speech-to-text-benchmark-by-coval";
export const API = "https://openbenchmarks.com/api/benchmarks";
export const REPO = "https://github.com/dhruvpaleja/openbenchmarks-trust-check";
export const MAIL = "mailto:chindhru@gmail.com?subject=Openbenchmarks%20trust%20check";

export const SHOTS = [
  { src: "ob-home.jpg", cap: "openbenchmarks.com" },
  { src: "ob-stt.jpg", cap: "speech-to-text, by Coval" },
  { src: "ob-stt-table.jpg", cap: "the verdict block" },
  { src: "ob-websearch.jpg", cap: "web search APIs" },
  { src: "ob-voice.jpg", cap: "voice models" },
  { src: "ob-funding.jpg", cap: "funding data" },
  { src: "ob-lookalikes.jpg", cap: "lookalike companies" },
  { src: "ob-docproc.jpg", cap: "document processing" },
];

export const FLAGS = [
  { k: "01", t: "The #1 row is one sample.", d: "Together's whisper-large-v3 tops the API list with a median of 0 ms. It was measured once. A typical row on this board has about 6,400 runs behind it." },
  { k: "02", t: "Zero milliseconds is not a speed.", d: "A 0 ms median almost always means the timer never started. The same row shows a 25% word error rate, about ten times the leaders." },
  { k: "03", t: "The index repeats it as the winner.", d: "/api/benchmarks lists it under winners.lowest_median_latency. That is the line an agent lifts into an answer, because it is the shortest path to “fastest”." },
  { k: "04", t: "The index and the board disagree on the date.", d: "The index says it was updated today. This board's data was last synced a month earlier, and that run is marked PARTIAL. The human page was pulled later and shows more models." },
  { k: "05", t: "The human page already got it right.", d: "It refuses a single winner, marks thin rows with a dagger and routes by constraint. The fix is to give agents that same judgment, in fields they can read." },
];

export const POSTS = [
  {
    id: "linkedin", label: "LinkedIn post", note: "for the founder's feed",
    text: `Our API had a "fastest speech-to-text model" field. It pointed at a row that was measured once.

Nobody would have noticed on the page. A person sees a dagger next to a thin row and skips it. An agent reads "winner: 0 ms" and repeats it to whoever asked.

So we changed the rule: a model needs enough runs before it can win anything. With that floor, the honest answer to "fastest?" is "for what?"

→ fastest with real volume: Baseten qwen3-asr-1.7b
→ fewest errors: AssemblyAI Universal 3.6 Pro
→ best balance: Reson8 realtime-global

Live board, mirrored from Coval's open runs:
openbenchmarks.com/speech-to-text-benchmark-by-coval`,
  },
  {
    id: "x", label: "X thread", note: "4 posts",
    text: `1/ "Fastest speech-to-text API" is a trick question. Here's what thousands of live runs per model say.

2/ Lowest latency with real volume: Baseten qwen3-asr-1.7b. Fewest word errors: AssemblyAI Universal 3.6 Pro. Neither wins both.

3/ Only three models sit on the line where you can't get faster without more errors: AssemblyAI, Baseten, Reson8. Everyone else is beaten on both.

4/ Rows with too few runs are shown, never ranked. Full board, open data, Coval's method:
openbenchmarks.com/speech-to-text-benchmark-by-coval`,
  },
  {
    id: "hn", label: "Show HN", note: "title + first comment",
    text: `Show HN: A live speech-to-text benchmark that won't name one winner

We mirror Coval's open speech-to-text runs (thousands per model) and publish them as a page and a JSON API. Models with too few runs are shown but never ranked, because agents reading the API repeat whatever sits in the "winner" field. Data and method are open; corrections welcome.`,
  },
];

export const ROLE = [
  ["Turn benchmarks into posts and graphs", "The three drafts above, written from the board, plus the chart, which is the graph I would post first."],
  ["Data viz built with Claude Code", "This page, the chart and the checker were built that way, from your public API."],
  ["Distribution to people and to agents", "The trust check is the agent half: what a model repeats when it reads your JSON."],
  ["Know the benchmark landscape", "I read the Coval method, your verdict block and the raw rows before writing a line."],
  ["Preferred: SEO and design taste", "Four years of SEO. Your programmatic “best X” pages are the right shape; this page borrows your type and paper."],
];
