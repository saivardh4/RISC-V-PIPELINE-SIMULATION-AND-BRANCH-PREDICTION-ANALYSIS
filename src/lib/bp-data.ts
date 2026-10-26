export type Predictor = "static" | "bimodal" | "gshare" | "tournament";
export type Trace = "loop" | "sort" | "matmul" | "fib";

export interface Row {
  trace: Trace;
  predictor: Predictor;
  instructions: number;
  cycles: number;
  CPI: number;
  IPC: number;
  data_stalls: number;
  struct_stalls: number;
  flush_bubbles: number;
  total_stalls: number;
  flush_events: number;
  raw_hazards: number;
  forwarded: number;
  branches: number;
  mispredicts: number;
  accuracy: number;
}

const raw = `loop,static,17003,32004,1.8822560724578015,0.5312773403324584,0,0,14997,14997,4999,6000,6000,5500,4999,0.09109090909090911
loop,bimodal,17003,18513,1.0888078574369229,0.9184356938367634,0,0,1506,1506,503,10499,10499,5500,503,0.9085454545454545
loop,gshare,17003,17067,1.0037640416397107,0.996250073240757,0,0,60,60,21,10482,10482,5500,21,0.9961818181818182
loop,tournament,17003,17028,1.001470328765512,0.9985318299271788,0,0,21,21,8,10499,10499,5500,8,0.9985454545454545
sort,static,16732,31035,1.854829070045422,0.5391332366682777,2016,2773,9510,14299,3170,9605,7589,4159,3170,0.2377975474873768
sort,bimodal,16732,24109,1.4408917045182883,0.6940146833132855,2016,3311,2046,7373,683,10718,8702,4159,683,0.8357778312094253
sort,gshare,16732,24041,1.4368276356681808,0.6959777047543779,2016,3456,1833,7305,611,10639,8623,4159,611,0.8530896850204376
sort,tournament,16732,23769,1.4205713602677503,0.7039421094703184,2016,3460,1557,7033,520,10713,8697,4159,520,0.8749699446982447
matmul,static,62522,84041,1.3441828476376316,0.743946407110815,4096,4369,13050,21515,4350,47892,43796,4624,4350,0.05925605536332179
matmul,bimodal,62522,72298,1.1563609609417485,0.8647818750172895,4096,4845,831,9772,278,47892,43796,4624,278,0.9398788927335641
matmul,gshare,62522,72367,1.1574645724704904,0.8639573286166347,4096,4836,909,9841,304,47892,43796,4624,304,0.9342560553633218
matmul,tournament,62522,72298,1.1563609609417485,0.8647818750172895,4096,4845,831,9772,278,47892,43796,4624,278,0.9398788927335641
fib,static,30329,44699,1.4738039500148372,0.6785162979037562,3192,6383,4791,14366,1597,11173,7981,3193,1597,0.4998434074538052
fib,bimodal,30329,44693,1.473606119555541,0.6786073881815944,3192,6383,4785,14360,1595,11173,7981,3193,1595,0.5004697776385845
fib,gshare,30329,40742,1.3433347621088727,0.7444160816847479,3192,6383,834,10409,278,11173,7981,3193,278,0.9129345443156905
fib,tournament,30329,40727,1.3428401859606318,0.7446902546222408,3192,6383,819,10394,273,11173,7981,3193,273,0.9145004697776385`;

export const ROWS: Row[] = raw.split("\n").map((l) => {
  const p = l.split(",");
  const n = p.slice(2).map(Number);
  const v = (i: number) => n[i] ?? 0;
  return {
    trace: p[0] as Trace,
    predictor: p[1] as Predictor,
    instructions: v(0), cycles: v(1), CPI: v(2), IPC: v(3), data_stalls: v(4),
    struct_stalls: v(5), flush_bubbles: v(6), total_stalls: v(7), flush_events: v(8),
    raw_hazards: v(9), forwarded: v(10), branches: v(11), mispredicts: v(12), accuracy: v(13),
  };
});

export const PREDICTORS: Predictor[] = ["static", "bimodal", "gshare", "tournament"];
export const TRACES: Trace[] = ["loop", "sort", "matmul", "fib"];

export const PRED_INFO: Record<Predictor, { name: string; short: string; color: string; desc: string }> = {
  static: { name: "Static", short: "Always not-taken", color: "var(--chart-4)", desc: "Zero hardware. Predicts every branch as not-taken. Only good when branches rarely jump." },
  bimodal: { name: "Bimodal", short: "2-bit saturating counters", color: "var(--chart-2)", desc: "Per-PC 2-bit counter table. Learns biased branches like loop back-edges cheaply." },
  gshare: { name: "GShare", short: "PC ⊕ global history", color: "var(--chart-3)", desc: "Hashes global history with PC. Captures correlated & recursive patterns." },
  tournament: { name: "Adaptive Tournament", short: "Confidence-based switcher", color: "var(--chart-1)", desc: "Runs predictors in parallel and picks the most confident one per branch (score = 0.9·score + outcome)." },
};

export const TRACE_INFO: Record<Trace, { name: string; desc: string; profile: string }> = {
  loop: { name: "Loop", desc: "Tight counted loops with highly regular back-edges.", profile: "Regular / biased" },
  sort: { name: "Sort", desc: "Data-dependent comparisons; branch outcomes depend on input values.", profile: "Data-dependent" },
  matmul: { name: "MatMul", desc: "Nested loops with heavy memory traffic and RAW hazards.", profile: "Nested loops, memory bound" },
  fib: { name: "Fibonacci", desc: "Recursive calls with alternating branch patterns.", profile: "Recursive / correlated" },
};

export const get = (t: Trace, p: Predictor) => ROWS.find((r) => r.trace === t && r.predictor === p)!;

/** Composite quality score 0-100: 50% accuracy, 35% IPC, 15% low flush ratio. */
export function qualityScore(r: Row) {
  const flushRatio = r.flush_bubbles / r.cycles;
  return Math.round((r.accuracy * 0.5 + r.IPC * 0.35 + (1 - flushRatio) * 0.15) * 100);
}

export function bestFor(t: Trace): Predictor {
  return PREDICTORS.reduce((b, p) => (get(t, p).CPI < get(t, b).CPI ? p : b), "static" as Predictor);
}

/** Map a free-text program description to weights over our 4 benchmark profiles. */
export function classifyProgram(text: string): Record<Trace, number> {
  const s = text.toLowerCase();
  const kw: Record<Trace, string[]> = {
    loop: ["loop", "for ", "while", "iterate", "counter", "array sum", "stream", "repeat", "dsp", "filter", "scan"],
    sort: ["sort", "search", "compare", "if ", "branchy", "data-dependent", "random", "tree", "hash", "parse", "parser", "binary", "quick", "merge", "bubble", "database", "lookup", "game"],
    matmul: ["matrix", "matmul", "multiply", "nested", "image", "convolution", "neural", "ml", "gemm", "vector", "grid", "stencil", "linear algebra", "memory"],
    fib: ["recurs", "fibonacci", "fib", "call", "function", "dfs", "backtrack", "factorial", "hanoi", "divide", "interpreter", "stack"],
  };
  const w = {} as Record<Trace, number>;
  let total = 0;
  for (const t of TRACES) {
    w[t] = kw[t].reduce((a, k) => a + (s.includes(k) ? 1 : 0), 0);
    total += w[t];
  }
  if (total === 0) {
    for (const t of TRACES) w[t] = 0.25;
    return w;
  }
  for (const t of TRACES) w[t] /= total;
  return w;
}

export interface Recommendation {
  ranking: { p: Predictor; cpi: number; acc: number; ipc: number; score: number }[];
  weights: Record<Trace, number>;
}

/** Weighted blend across benchmark profiles. hwBudget 0..1 penalises complex predictors. */
export function recommend(weights: Record<Trace, number>, hwBudget = 1): Recommendation {
  const cost: Record<Predictor, number> = { static: 0, bimodal: 0.3, gshare: 0.6, tournament: 1 };
  const ranking = PREDICTORS.map((p) => {
    let cpi = 0, acc = 0, ipc = 0, q = 0;
    for (const t of TRACES) {
      const r = get(t, p);
      cpi += r.CPI * weights[t]; acc += r.accuracy * weights[t]; ipc += r.IPC * weights[t]; q += qualityScore(r) * weights[t];
    }
    const penalty = (1 - hwBudget) * cost[p] * 25;
    return { p, cpi, acc, ipc, score: Math.round(q - penalty) };
  }).sort((a, b) => b.score - a.score);
  return { ranking, weights };
}
