import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Activity, Brain, BarChart3 } from "lucide-react";
import { PREDICTORS, PRED_INFO, TRACES, TRACE_INFO, bestFor, get } from "@/lib/bp-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Branch//Lab — RISC-V Branch Predictor Advisor" },
      { name: "description", content: "Find the ideal branch predictor for your program, backed by RISC-V 5-stage pipeline simulation data." },
      { property: "og:title", content: "Branch//Lab — RISC-V Branch Predictor Advisor" },
      { property: "og:description", content: "Interactive advisor and live telemetry for Static, Bimodal, GShare and Adaptive Tournament predictors." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-6 py-24">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">RV32I · 5-stage pipeline · trace-driven</p>
          <h1 className="mt-6 max-w-4xl font-display text-5xl font-bold leading-[1.05] md:text-7xl">
            Predict the branch.<br />
            <span className="text-gradient">Pick the predictor.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Describe your program and we'll tell you which branch predictor keeps your pipeline full —
            grounded in cycle-accurate simulation of four workloads and four predictors.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/advisor" className="btn-primary">Ask the advisor <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/live" className="btn-ghost">Watch live telemetry</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-px bg-border md:grid-cols-4">
        {TRACES.map((t) => {
          const b = bestFor(t);
          const r = get(t, b);
          return (
            <div key={t} className="bg-background p-6">
              <p className="font-mono text-xs uppercase text-muted-foreground">{TRACE_INFO[t].name} workload</p>
              <p className="mt-3 font-display text-2xl font-bold" style={{ color: PRED_INFO[b].color }}>{PRED_INFO[b].name}</p>
              <p className="mt-1 font-mono text-sm text-muted-foreground">CPI {r.CPI.toFixed(3)} · {(r.accuracy * 100).toFixed(1)}% acc</p>
            </div>
          );
        })}
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-20 md:grid-cols-3">
        {[
          { icon: Brain, title: "Program Advisor", body: "Type a description like “recursive tree search” and get a ranked recommendation.", to: "/advisor" as const },
          { icon: Activity, title: "Live Telemetry", body: "Streaming accuracy, IPC and flush metrics replayed from the simulator in real time.", to: "/live" as const },
          { icon: BarChart3, title: "Benchmark Explorer", body: "Compare every parameter from the results sheet side by side.", to: "/benchmarks" as const },
        ].map((f) => (
          <Link key={f.title} to={f.to} className="panel group p-8 transition-transform hover:-translate-y-1">
            <f.icon className="h-6 w-6 text-primary" />
            <h3 className="mt-6 font-display text-xl font-bold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
          </Link>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <h2 className="font-display text-3xl font-bold">The contenders</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {PREDICTORS.map((p) => (
            <div key={p} className="panel p-6">
              <div className="h-1 w-10 rounded" style={{ background: PRED_INFO[p].color }} />
              <h3 className="mt-4 font-display text-lg font-bold">{PRED_INFO[p].name}</h3>
              <p className="font-mono text-xs text-muted-foreground">{PRED_INFO[p].short}</p>
              <p className="mt-3 text-sm text-muted-foreground">{PRED_INFO[p].desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
