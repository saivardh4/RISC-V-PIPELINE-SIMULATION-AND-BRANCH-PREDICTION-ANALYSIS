import { useEffect, useState } from "react";

const STAGES = ["FETCH", "DECODE", "EXECUTE", "MEMORY", "WRITE"];
const OPS = ["add x1,x2,x3", "beq x1,x0,L1", "lw x4,0(x5)", "addi x6,x6,1", "bne x6,x7,LOOP", "sw x4,4(x5)", "jal ra,FIB", "sub x8,x1,x4"];

/** Animated 5-stage pipeline with a live predictor guessing branches. */
export function PipelineHero() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 700);
    return () => clearInterval(id);
  }, []);
  const flush = tick % 9 === 8;
  return (
    <div className="panel glow relative overflow-hidden p-5 font-mono text-xs">
      <div className="mb-4 flex items-center justify-between text-muted-foreground">
        <span>rv32i_core · 5-stage</span>
        <span className={flush ? "text-destructive" : "text-primary"}>{flush ? "✗ MISPREDICT · FLUSH" : "✓ PREDICT HIT"}</span>
      </div>
      <div className="space-y-2">
        {STAGES.map((s, i) => {
          const op = OPS[(tick - i + OPS.length * 100) % OPS.length]!;
          const isBranch = /^(beq|bne|jal)/.test(op);
          return (
            <div key={s} className="flex items-center gap-3">
              <span className="w-16 text-muted-foreground">{s}</span>
              <div
                key={tick + s}
                className={`flex-1 rounded border px-3 py-2 animate-in fade-in slide-in-from-left-4 duration-500 ${
                  flush && i < 3 ? "border-destructive text-destructive opacity-50 line-through" : isBranch ? "border-primary text-primary" : "border-border"
                }`}
              >
                {op}
                {isBranch && i === 0 && <span className="float-right">→ taken?</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-between text-muted-foreground">
        <span>cycle {1000 + tick}</span><span>IPC {(0.99 - (flush ? 0.2 : 0)).toFixed(2)}</span>
      </div>
    </div>
  );
}
