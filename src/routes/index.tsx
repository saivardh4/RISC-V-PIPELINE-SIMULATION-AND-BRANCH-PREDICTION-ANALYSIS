import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Activity, Brain, BarChart3, BookOpen } from "lucide-react";
import { PREDICTORS, PRED_INFO, TRACES, TRACE_INFO, bestFor, get, ROWS } from "@/lib/bp-data";
import { PipelineHero } from "@/components/PipelineHero";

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

function Counter({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const start = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 1400);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toFixed(decimals)}{suffix}</>;
}

const totalBranches = TRACES.reduce((a, t) => a + get(t, "static").branches, 0);
const saved = TRACES.reduce((a, t) => a + get(t, "static").cycles - get(t, "tournament").cycles, 0);
const bestAcc = Math.max(...ROWS.map((r) => r.accuracy)) * 100;

function Index() {
  const ticker = ROWS.map((r) => `${TRACE_INFO[r.trace].name.toUpperCase()}·${PRED_INFO[r.predictor].name.toUpperCase()} ${(r.accuracy * 100).toFixed(1)}%  CPI ${r.CPI.toFixed(2)}`);
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="orb absolute -right-40 -top-40 h-[500px] w-[500px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">RV32I · 5-stage pipeline · trace-driven</p>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] md:text-7xl">
              Predict the branch.<br />
              <span className="text-gradient">Pick the predictor.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Processors guess which way your code will go before they know. Guess wrong, and work gets thrown away.
              Tell us what your program does — we'll tell you the best guesser for it.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/advisor" className="btn-primary">Ask the advisor <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/live" className="btn-ghost">Watch live telemetry</Link>
            </div>
          </div>
          <PipelineHero />
        </div>
        <div className="relative overflow-hidden border-t border-border py-3">
          <div className="marquee flex w-max gap-10 font-mono text-xs text-muted-foreground">
            {[...ticker, ...ticker].map((t, i) => <span key={i}><span className="text-primary">●</span> {t}</span>)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-16 md:grid-cols-3">
        <BigStat value={<Counter to={totalBranches} />} label="branches simulated" sub="across 4 workloads" />
        <BigStat value={<Counter to={bestAcc} decimals={2} suffix="%" />} label="peak prediction accuracy" sub="adaptive tournament on loops" />
        <BigStat value={<Counter to={saved} />} label="clock cycles saved" sub="tournament vs. no prediction" />
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <p className="font-mono text-xs uppercase text-muted-foreground">Champion per workload</p>
        <div className="mt-4 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-4">
          {TRACES.map((t) => {
            const b = bestFor(t);
            const r = get(t, b);
            return (
              <div key={t} className="bg-background p-6">
                <p className="font-mono text-xs uppercase text-muted-foreground">{TRACE_INFO[t].name} · {TRACE_INFO[t].profile}</p>
                <p className="mt-3 font-display text-2xl font-bold" style={{ color: PRED_INFO[b].color }}>{PRED_INFO[b].name}</p>
                <div className="mt-3 h-1.5 rounded bg-secondary"><div className="h-1.5 rounded" style={{ width: `${r.accuracy * 100}%`, background: PRED_INFO[b].color }} /></div>
                <p className="mt-2 font-mono text-sm text-muted-foreground">{(r.accuracy * 100).toFixed(1)}% right · CPI {r.CPI.toFixed(3)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-20 md:grid-cols-4">
        {[
          { icon: Brain, title: "Program Advisor", body: "Describe your code, get a ranked recommendation.", to: "/advisor" as const },
          { icon: Activity, title: "Live Telemetry", body: "Watch accuracy, speed and waste update in real time.", to: "/live" as const },
          { icon: BarChart3, title: "Benchmarks", body: "Every number from the simulation, side by side.", to: "/benchmarks" as const },
          { icon: BookOpen, title: "Glossary", body: "CPI? Stalls? Every term in plain English.", to: "/glossary" as const },
        ].map((f) => (
          <Link key={f.title} to={f.to} className="panel group p-7 transition-all hover:-translate-y-1 hover:border-primary">
            <f.icon className="h-6 w-6 text-primary transition-transform group-hover:scale-110" />
            <h3 className="mt-6 font-display text-xl font-bold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            <ArrowRight className="mt-4 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <h2 className="font-display text-3xl font-bold">The contenders</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {PREDICTORS.map((p, i) => (
            <div key={p} className="panel p-6">
              <div className="flex items-center justify-between">
                <div className="h-1 w-10 rounded" style={{ background: PRED_INFO[p].color }} />
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              </div>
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

function BigStat({ value, label, sub }: { value: React.ReactNode; label: string; sub: string }) {
  return (
    <div className="panel p-8">
      <p className="font-display text-5xl font-bold text-gradient">{value}</p>
      <p className="mt-3 font-medium">{label}</p>
      <p className="font-mono text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}
