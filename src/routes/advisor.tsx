import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Sparkles, Trophy } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { PRED_INFO, TRACES, TRACE_INFO, classifyProgram, recommend } from "@/lib/bp-data";

export const Route = createFileRoute("/advisor")({
  head: () => ({
    meta: [
      { title: "Predictor Advisor — Branch//Lab" },
      { name: "description", content: "Describe your program and get a ranked branch predictor recommendation." },
      { property: "og:title", content: "Predictor Advisor — Branch//Lab" },
      { property: "og:description", content: "Which branch predictor suits your program? Ask the advisor." },
    ],
  }),
  component: Advisor,
});

const examples = [
  "A recursive Fibonacci / DFS backtracking solver",
  "Quicksort on random input data with lots of comparisons",
  "Matrix multiply for a neural network layer",
  "A DSP filter that loops over a stream of samples",
];

function Advisor() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState<string | null>(null);
  const [budget, setBudget] = useState([100]);

  const rec = useMemo(() => (query === null ? null : recommend(classifyProgram(query), (budget[0] ?? 100) / 100)), [query, budget]);
  const top = rec?.ranking[0];

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Advisor</p>
      <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">What does your program do?</h1>

      <form
        className="panel mt-8 p-6"
        onSubmit={(e) => { e.preventDefault(); setQuery(text); }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="e.g. binary search tree insertion with recursive calls…"
          className="w-full resize-none bg-transparent font-mono text-base outline-none placeholder:text-muted-foreground"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button type="button" key={ex} onClick={() => { setText(ex); setQuery(ex); }} className="chip">{ex}</button>
          ))}
        </div>
        <div className="mt-6 grid items-center gap-4 md:grid-cols-[1fr_auto]">
          <div>
            <div className="flex justify-between font-mono text-xs text-muted-foreground">
              <span>Hardware budget: tiny core</span><span>{budget[0]}%</span><span>high-perf core</span>
            </div>
            <Slider className="mt-3" value={budget} onValueChange={setBudget} max={100} step={5} />
          </div>
          <button type="submit" className="btn-primary"><Sparkles className="h-4 w-4" /> Recommend</button>
        </div>
      </form>

      {rec && top && (
        <div className="mt-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="panel glow p-8">
            <div className="flex items-center gap-3 font-mono text-xs uppercase text-muted-foreground"><Trophy className="h-4 w-4 text-primary" /> Recommended</div>
            <h2 className="mt-3 font-display text-4xl font-bold" style={{ color: PRED_INFO[top.p].color }}>{PRED_INFO[top.p].name}</h2>
            <p className="mt-2 text-muted-foreground">{PRED_INFO[top.p].desc}</p>
            <div className="mt-6 grid grid-cols-3 gap-4 font-mono">
              <Stat label="Est. accuracy" value={`${(top.acc * 100).toFixed(1)}%`} />
              <Stat label="Est. CPI" value={top.cpi.toFixed(3)} />
              <Stat label="Est. IPC" value={top.ipc.toFixed(3)} />
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="panel p-6">
              <h3 className="font-display font-bold">Workload fingerprint</h3>
              <p className="text-xs text-muted-foreground">How your description maps onto simulated benchmarks</p>
              <div className="mt-4 space-y-3">
                {TRACES.map((t) => (
                  <div key={t}>
                    <div className="flex justify-between font-mono text-xs"><span>{TRACE_INFO[t].name} · {TRACE_INFO[t].profile}</span><span>{Math.round(rec.weights[t] * 100)}%</span></div>
                    <div className="mt-1 h-2 rounded bg-secondary"><div className="h-2 rounded bg-primary transition-all" style={{ width: `${rec.weights[t] * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="panel p-6">
              <h3 className="font-display font-bold">Full ranking</h3>
              <p className="text-xs text-muted-foreground">Quality score blends accuracy, IPC and flush cost</p>
              <ol className="mt-4 space-y-3">
                {rec.ranking.map((r, i) => (
                  <li key={r.p} className="flex items-center gap-3 font-mono text-sm">
                    <span className="w-5 text-muted-foreground">{i + 1}</span>
                    <span className="h-3 w-3 rounded-full" style={{ background: PRED_INFO[r.p].color }} />
                    <span className="flex-1">{PRED_INFO[r.p].name}</span>
                    <span className="text-primary">{r.score}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
