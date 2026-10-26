import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "How it works — Branch//Lab" },
      { name: "description", content: "The RISC-V 5-stage pipeline simulator and adaptive branch predictor switcher explained." },
      { property: "og:title", content: "How it works — Branch//Lab" },
      { property: "og:description", content: "Pipeline model, hazards and the confidence-based adaptive switcher." },
    ],
  }),
  component: Learn,
});

const stages = ["IF", "ID", "EX", "MEM", "WB"];

function Learn() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Under the hood</p>
      <h1 className="mt-3 font-display text-4xl font-bold">How the simulator works</h1>

      <div className="mt-10 flex gap-2">
        {stages.map((s, i) => (
          <div key={s} className="panel flex-1 p-4 text-center font-mono font-bold" style={{ animationDelay: `${i * 120}ms` }}>
            <span className="text-primary">{s}</span>
          </div>
        ))}
      </div>

      <div className="mt-10 space-y-8 text-muted-foreground">
        <Block title="Trace-driven pipeline">
          RISC-V instruction traces are fed into a cycle-accurate 5-stage model. Register scoreboarding tracks in-flight writes, full bypass forwarding (EX→EX, MEM→EX) resolves most RAW hazards, and load-use cases cost a 1-cycle stall.
        </Block>
        <Block title="Control hazards">
          Every misprediction flushes the pipeline with a 3-cycle penalty. That's why accuracy translates almost directly into CPI — static prediction on the loop trace wastes nearly 15,000 bubble cycles.
        </Block>
        <Block title="The novel bit: confidence-based switching">
          All predictors run in parallel. Each keeps a confidence score updated after every resolved branch: <code className="font-mono text-primary">score = 0.9 · score + outcome</code>. The highest-confidence predictor wins each cycle, adapting automatically to program phase changes.
        </Block>
        <Block title="How the advisor decides">
          Your description is matched against four workload profiles (loops, data-dependent, nested/memory, recursive). Measured metrics are blended by that fingerprint into a quality score — 50% accuracy, 35% IPC, 15% flush cost — with an optional penalty for hardware-hungry predictors.
        </Block>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-primary pl-6">
      <h2 className="font-display text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 leading-relaxed">{children}</p>
    </div>
  );
}
