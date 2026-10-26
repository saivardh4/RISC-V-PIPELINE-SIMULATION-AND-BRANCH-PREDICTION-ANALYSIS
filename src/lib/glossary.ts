export const GLOSSARY: { term: string; plain: string; analogy: string; better: "higher" | "lower" | "context" }[] = [
  { term: "Branch", plain: "A point in a program where it has to choose a path, like an if/else or the end of a loop.", analogy: "A fork in the road.", better: "context" },
  { term: "Branch predictor", plain: "A small circuit that guesses which path the program will take before it actually knows, so the processor doesn't have to wait.", analogy: "A GPS guessing your next turn before you signal.", better: "context" },
  { term: "Accuracy", plain: "How often the predictor guessed the path correctly.", analogy: "A weather forecaster's hit rate.", better: "higher" },
  { term: "Mispredicts", plain: "How many times the guess was wrong. Each one throws away work.", analogy: "Wrong turns that force a U-turn.", better: "lower" },
  { term: "Instructions", plain: "The number of small steps the program ran.", analogy: "Steps in a recipe.", better: "context" },
  { term: "Cycles", plain: "Ticks of the processor's clock it took to finish. Fewer means faster.", analogy: "Seconds on a stopwatch.", better: "lower" },
  { term: "CPI (cycles per instruction)", plain: "How many clock ticks each step costs on average. 1.0 is perfect for this processor.", analogy: "Minutes per kilometre while running.", better: "lower" },
  { term: "IPC (instructions per cycle)", plain: "The flip side of CPI: how many steps get done per clock tick. 1.0 is the max here.", analogy: "Kilometres per minute.", better: "higher" },
  { term: "Pipeline", plain: "The processor works like an assembly line with 5 stations (fetch, decode, execute, memory, write back), working on 5 steps at once.", analogy: "A car wash with several cars inside at once.", better: "context" },
  { term: "Flush bubbles", plain: "Empty slots in the assembly line caused by wrong guesses — the line gets cleared and refilled (3 ticks each).", analogy: "Throwing away half-made sandwiches after a wrong order.", better: "lower" },
  { term: "Flush events", plain: "How many times the assembly line had to be cleared.", analogy: "Number of times the order was cancelled.", better: "lower" },
  { term: "Data stalls", plain: "Pauses because a step needed a result that wasn't ready yet.", analogy: "Waiting for the oven before you can ice the cake.", better: "lower" },
  { term: "Struct stalls", plain: "Pauses because two steps wanted the same piece of hardware at once.", analogy: "Two cooks needing the one blender.", better: "lower" },
  { term: "Total stalls", plain: "All the pauses added together.", analogy: "Total time stuck in traffic.", better: "lower" },
  { term: "RAW hazards", plain: "Read-after-write: a step wants to read a value that an earlier step is still writing.", analogy: "Reading a letter before it's finished being written.", better: "context" },
  { term: "Forwarded", plain: "Times the processor took a shortcut and passed a fresh result directly to the next step, avoiding a pause.", analogy: "Handing a dish straight to the waiter instead of the counter.", better: "higher" },
  { term: "Quality score", plain: "Our 0–100 overall grade: half accuracy, about a third speed (IPC), the rest for few wasted cycles.", analogy: "An overall report-card grade.", better: "higher" },
];

export const glossaryFor = (label: string) =>
  GLOSSARY.find((g) => g.term.toLowerCase().startsWith(label.toLowerCase()));
