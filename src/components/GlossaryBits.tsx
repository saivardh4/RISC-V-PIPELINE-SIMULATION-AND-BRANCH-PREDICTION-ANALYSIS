import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import type { GLOSSARY } from "@/lib/glossary";

export function GlossaryCard({ g }: { g: (typeof GLOSSARY)[number] }) {
  return (
    <div className="panel p-6">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg font-bold">{g.term}</h3>
        <BetterBadge better={g.better} />
      </div>
      <p className="mt-2 text-sm">{g.plain}</p>
      <p className="mt-3 font-mono text-xs text-muted-foreground">≈ {g.analogy}</p>
    </div>
  );
}

export function BetterBadge({ better }: { better: "higher" | "lower" | "context" }) {
  if (better === "context") return <span className="chip flex shrink-0 items-center gap-1"><Minus className="h-3 w-3" /> info</span>;
  const Icon = better === "higher" ? ArrowUp : ArrowDown;
  return <span className="chip flex shrink-0 items-center gap-1 text-primary"><Icon className="h-3 w-3" /> {better} is better</span>;
}
