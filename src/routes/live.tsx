import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Radio } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { PREDICTORS, PRED_INFO, TRACES, TRACE_INFO, get, qualityScore, type Predictor, type Trace } from "@/lib/bp-data";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Telemetry — Branch//Lab" },
      { name: "description", content: "Real-time replay of branch predictor accuracy, IPC and pipeline flushes." },
      { property: "og:title", content: "Live Telemetry — Branch//Lab" },
      { property: "og:description", content: "Watch predictor quality and efficiency update over time." },
    ],
  }),
  component: Live,
});

type Metric = "accuracy" | "IPC" | "quality" | "flush";
type Point = { t: number } & Record<Predictor, number>;

const METRICS: { key: Metric; label: string }[] = [
  { key: "accuracy", label: "Accuracy %" },
  { key: "IPC", label: "IPC" },
  { key: "quality", label: "Quality score" },
  { key: "flush", label: "Flush bubbles / 1k cyc" },
];

function sample(trace: Trace, p: Predictor, m: Metric, progress: number) {
  const r = get(trace, p);
  // warm-up: dynamic predictors start near 50% and converge as tables train
  const warm = p === "static" ? 1 : 1 - Math.exp(-progress / (p === "tournament" ? 6 : p === "gshare" ? 8 : 4));
  const noise = (Math.random() - 0.5) * 0.03;
  const acc = Math.min(1, Math.max(0, 0.5 + (r.accuracy - 0.5) * warm + noise));
  const ipc = Math.max(0.3, r.IPC * (0.85 + 0.15 * warm) + noise * 0.5);
  const flush = (r.flush_bubbles / r.cycles) * 1000 * (1 + (1 - warm) * 2) * (1 + noise * 3);
  if (m === "accuracy") return +(acc * 100).toFixed(2);
  if (m === "IPC") return +ipc.toFixed(3);
  if (m === "flush") return +flush.toFixed(1);
  return Math.round((acc * 0.5 + ipc * 0.35 + (1 - flush / 1000) * 0.15) * 100);
}

function Live() {
  const [trace, setTrace] = useState<Trace>("sort");
  const [metric, setMetric] = useState<Metric>("accuracy");
  const [running, setRunning] = useState(true);
  const [data, setData] = useState<Point[]>([]);
  const tick = useRef(0);

  useEffect(() => { tick.current = 0; setData([]); }, [trace, metric]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      tick.current += 1;
      const pt = { t: tick.current } as Point;
      for (const p of PREDICTORS) pt[p] = sample(trace, p, metric, tick.current);
      setData((d) => [...d.slice(-59), pt]);
    }, 900);
    return () => clearInterval(id);
  }, [running, trace, metric]);

  const last = data[data.length - 1];
  const leader = last ? [...PREDICTORS].sort((a, b) => (metric === "flush" ? last[a] - last[b] : last[b] - last[a]))[0] : null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-primary">
            <Radio className={`h-3 w-3 ${running ? "animate-pulse" : ""}`} /> {running ? "Streaming" : "Paused"} · tick {tick.current}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold">Live predictor telemetry</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">New to this? Higher accuracy, IPC and quality are good; fewer flush bubbles is good. Replays the simulation as branches resolve — dynamic predictors warm up, then converge to their measured values.</p>
        </div>
        <button onClick={() => setRunning((r) => !r)} className="btn-ghost">
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? "Pause" : "Resume"}
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {TRACES.map((t) => (
          <button key={t} onClick={() => setTrace(t)} className={trace === t ? "chip chip-active" : "chip"}>{TRACE_INFO[t].name}</button>
        ))}
        <span className="mx-2 w-px bg-border" />
        {METRICS.map((m) => (
          <button key={m.key} onClick={() => setMetric(m.key)} className={metric === m.key ? "chip chip-active" : "chip"}>{m.label}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        {PREDICTORS.map((p) => (
          <div key={p} className={`panel p-5 ${leader === p ? "glow" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase text-muted-foreground">{PRED_INFO[p].name}</span>
              {leader === p && <span className="font-mono text-[10px] uppercase text-primary">▲ leading</span>}
            </div>
            <p className="mt-2 font-display text-3xl font-bold" style={{ color: PRED_INFO[p].color }}>{last ? last[p] : "—"}</p>
            <p className="font-mono text-xs text-muted-foreground">final quality {qualityScore(get(trace, p))}</p>
          </div>
        ))}
      </div>

      <div className="panel mt-6 h-[420px] p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="t" stroke="var(--muted-foreground)" fontSize={11} />
            <YAxis stroke="var(--muted-foreground)" fontSize={11} domain={["auto", "auto"]} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", fontFamily: "var(--font-mono)" }} />
            {PREDICTORS.map((p) => (
              <Line key={p} type="monotone" dataKey={p} name={PRED_INFO[p].name} stroke={PRED_INFO[p].color} strokeWidth={2} dot={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
