import { Link } from "@tanstack/react-router";
import { Cpu } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/advisor", label: "Advisor" },
  { to: "/live", label: "Live Telemetry" },
  { to: "/benchmarks", label: "Benchmarks" },
  { to: "/learn", label: "How it works" },
  { to: "/glossary", label: "Glossary" },
] as const;

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <Cpu className="h-5 w-5 text-primary" /> BRANCH<span className="text-primary">//</span>LAB
        </Link>
        <div className="ml-auto flex flex-wrap gap-1 font-mono text-xs uppercase tracking-wider">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded px-3 py-2 text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "rounded px-3 py-2 bg-secondary text-primary" }}
              activeOptions={{ exact: true }}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
