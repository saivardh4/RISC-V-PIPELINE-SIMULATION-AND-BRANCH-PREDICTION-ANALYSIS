import { createFileRoute } from "@tanstack/react-router";
import { GlossaryCard } from "@/components/GlossaryBits";
import { GLOSSARY } from "@/lib/glossary";

export const Route = createFileRoute("/glossary")({
  head: () => ({
    meta: [
      { title: "Glossary in plain English — Branch//Lab" },
      { name: "description", content: "Every branch prediction and pipeline term explained simply, with everyday analogies." },
      { property: "og:title", content: "Glossary in plain English — Branch//Lab" },
      { property: "og:description", content: "CPI, IPC, stalls, flushes and more — explained for everyone." },
    ],
  }),
  component: Glossary,
});

function Glossary() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">No jargon zone</p>
      <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">What do these words mean?</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Every term on this site, in plain English, with an everyday comparison.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {GLOSSARY.map((g) => <GlossaryCard key={g.term} g={g} />)}
      </div>
    </div>
  );
}

