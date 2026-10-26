import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, Radar, RadarChart, PolarGrid, PolarAngleAxis } from "recharts";
import { glossaryFor } from "@/lib/glossary";
import { BetterBadge } from "@/components/GlossaryBits";
import { Link } from "@tanstack/react-router";
import { PREDICTORS, PRED_INFO, ROWS, TRACES, TRACE_INFO, get, qualityScore, bestFor, type Row } from "@/lib/bp-data";

export const Route = createFileRoute("/benchmarks")({
  head: () => ({
    meta: [
      { title: "Benchmark Explorer — Branch//Lab" },
      { name: "description", content: "Compare CPI, IPC, stalls, flushes and accuracy across predictors and workloads." },
      { property: "og:title", content: "Benchmark Explorer — Branch//Lab" },
      { property: "og:description", content: "Every simulation parameter, side by side." },
    ],
  }),
  component: Bench,
});

const PARAMS: { key: keyof Row; label: string; pct?: boolean }[] = [
  { key: "accuracy", label: "Accuracy", pct: true },
  { key: "CPI", label: "CPI" },
  { key: "IPC", label: "IPC" },
  { key: "cycles", label: "Cycles" },
  { key: "flush_bubbles", label: "Flush bubbles" },
  { key: "mispredicts", label: "Mispredicts" },
  { key: "total_stalls", label: "Total stalls" },
  { key: "data_stalls", label: "Data stalls" },
  { key: "struct_stalls", label: "Struct stalls" },
  { key: "forwarded", label: "Forwarded" },
];

function Bench() {
  const [param, setParam] = useState(PARAMS[0]!);
  const chart = TRACES.map((t) => {
    const o: Record<string, number | string> = { trace: TRACE_INFO[t].name };
    for (const p of PREDICTORS) {
      const v = get(t, p)[param.key] as number;
      o[p] = param.pct ? +(v * 100).toFixed(2) : +v.toFixed(3);
    }
    return o;
  });
  const radar = TRACES.map((t) => {
    const o: Record<string, number | string> = { trace: TRACE_INFO[t].name };
    for (const p of PREDICTORS) o[p] = qualityScore(get(t, p));
    return o;
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Results sheet</p>
      <h1 className="mt-3 font-display text-4xl font-bold">Benchmark explorer</h1>

      <div className="mt-8 flex flex-wrap gap-2">
        {PARAMS.map((p) => (
          <button key={p.key} onClick={() => setParam(p)} className={param.key === p.key ? "chip chip-active" : "chip"}>{p.label}</button>
        ))}
      </div>

      {(() => {
        const g = glossaryFor(param.label);
        return g ? (
          <div className="panel mt-4 flex flex-wrap items-center gap-4 p-5">
            <div className="flex-1">
              <p className="font-mono text-xs uppercase text-primary">What is “{param.label}”?</p>
              <p className="mt-1">{g.plain} <span className="text-muted-foreground">≈ {g.analogy}</span></p>
            </div>
            <BetterBadge better={g.better} />
            <Link to="/glossary" className="font-mono text-xs text-primary underline">All terms →</Link>
          </div>
        ) : null;
      })()}

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="panel h-[400px] p-4">
          <ResponsiveContainer>
            <BarChart data={chart}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="trace" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} />
              <Tooltip cursor={{ fill: "var(--secondary)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)" }} />
              <Legend />
              {PREDICTORS.map((p) => <Bar key={p} dataKey={p} name={PRED_INFO[p].name} fill={PRED_INFO[p].color} radius={[3, 3, 0, 0]} />)}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel h-[400px] p-4">
          <p className="font-mono text-xs uppercase text-muted-foreground">Quality score radar</p>
          <ResponsiveContainer height="92%">
            <RadarChart data={radar}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="trace" stroke="var(--muted-foreground)" fontSize={11} />
              {PREDICTORS.map((p) => <Radar key={p} dataKey={p} stroke={PRED_INFO[p].color} fill={PRED_INFO[p].color} fillOpacity={0.12} />)}
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full font-mono text-sm">
          <thead className="text-left text-xs uppercase text-muted-foreground">
            <tr className="border-b border-border">
              <th className="p-3">Trace</th><th className="p-3">Predictor</th><th className="p-3">Acc</th><th className="p-3">CPI</th><th className="p-3">IPC</th><th className="p-3">Cycles</th><th className="p-3">Mispred</th><th className="p-3">Flush</th><th className="p-3">Quality</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => {
              const win = bestFor(r.trace) === r.predictor;
              return (
                <tr key={r.trace + r.predictor} className={`border-b border-border ${win ? "bg-secondary" : ""}`}>
                  <td className="p-3">{TRACE_INFO[r.trace].name}</td>
                  <td className="p-3" style={{ color: PRED_INFO[r.predictor].color }}>{PRED_INFO[r.predictor].name}{win && " ★"}</td>
                  <td className="p-3">{(r.accuracy * 100).toFixed(1)}%</td>
                  <td className="p-3">{r.CPI.toFixed(3)}</td>
                  <td className="p-3">{r.IPC.toFixed(3)}</td>
                  <td className="p-3">{r.cycles.toLocaleString()}</td>
                  <td className="p-3">{r.mispredicts}</td>
                  <td className="p-3">{r.flush_bubbles}</td>
                  <td className="p-3 text-primary">{qualityScore(r)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
