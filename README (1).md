# Trace-Driven RISC-V Pipeline Simulation & Dynamic Branch Prediction Analysis

A Python-based, cycle-accurate simulator of a five-stage RISC-V
pipeline, developed to study pipeline hazards and compare dynamic
branch-prediction strategies across different execution workloads.

## Project Overview

This project models an in-order, single-issue RISC-V pipeline and
evaluates how branch prediction affects execution time and pipeline
efficiency. It consumes structured instruction traces generated from
benchmark programs and simulates instruction flow, stalls, forwarding,
branch mispredictions, and pipeline flushes.

The simulator models these five stages:

  Stage   Description
  ------- --------------------
  IF      Instruction Fetch
  ID      Instruction Decode
  EX      Execute
  MEM     Memory Access
  WB      Write Back

## Key Features

-   **Cycle-accurate pipeline simulation:** Models the five pipeline
    stages with stall and flush handling.
-   **Data-hazard detection:** Uses register scoreboarding to track
    in-flight register writes.
-   **Data forwarding:** Supports EX-to-EX and MEM-to-EX bypass
    forwarding.
-   **Load-use hazard handling:** Inserts a one-cycle stall when
    forwarding cannot resolve a load-use dependency.
-   **Structural-hazard handling:** Models contention between
    instruction fetch and data access through a unified memory port.
-   **Branch prediction:** Compares four prediction strategies: Static,
    Bimodal, GShare, and a confidence-based Tournament predictor.
-   **Performance analysis:** Reports cycles, CPI, IPC, bubbles, branch
    mispredictions, and prediction accuracy.

## Branch Prediction Strategies

  -----------------------------------------------------------------------
  Predictor                           Description
  ----------------------------------- -----------------------------------
  Static (Always Not-Taken)           Always predicts that a conditional
                                      branch will not be taken.

  Bimodal                             Uses a table of 2-bit saturating
                                      counters indexed by the branch
                                      address.

  GShare                              XORs the branch address with a
                                      Global History Register (GHR) to
                                      index its 2-bit counter table.

  Tournament (Adaptive)               Maintains Bimodal and GShare
                                      predictors and uses confidence
                                      scores to select between their
                                      predictions.
  -----------------------------------------------------------------------

The predictor tables use **2¹⁰ (1,024) entries**. The Tournament
predictor maintains confidence scores to adapt its choice based on
predictor performance.

## Workloads Evaluated

Four benchmark traces were used to examine different branch behaviours:

  Trace                Benchmark                        Instructions   Branches
  -------------------- ------------------------------ -------------- ----------
  `loop_trace.csv`     Loop iteration kernel                  17,003      5,500
  `sort_trace.csv`     Bubble/insertion sort kernel           16,732      4,159
  `matmul_trace.csv`   Matrix multiplication kernel           62,522      4,624
  `fib_trace.csv`      Recursive Fibonacci kernel             30,329      3,193

These workloads represent predictable iterative loops, data-dependent
comparisons, nested loops, and recursive control flow.

## Experimental Results

The table below summarizes the main results reported by the simulator.
Lower CPI and fewer execution cycles indicate better pipeline
performance; higher IPC and branch-prediction accuracy are desirable.

  -----------------------------------------------------------------------------------------------------
  Trace    Predictor          Cycles         CPI         IPC        Total   Mispredictions     Accuracy
                                                                  Bubbles                  
  -------- ------------ ------------ ----------- ----------- ------------ ---------------- ------------
  loop     Static             32,004       1.882       0.531       14,997            4,999        9.11%

  loop     Bimodal            18,513       1.089       0.918        1,506              503       90.85%

  loop     GShare             17,067       1.004       0.996           60               21       99.62%

  loop     Tournament     **17,028**   **1.001**   **0.999**       **21**            **8**   **99.85%**

  sort     Static             31,035       1.855       0.539       14,299            3,170       23.78%

  sort     Bimodal            24,109       1.441       0.694        7,373              683       83.58%

  sort     GShare             24,041       1.437       0.696        7,305              611       85.31%

  sort     Tournament     **23,769**   **1.421**   **0.704**    **7,033**          **520**   **87.50%**

  matmul   Static             84,041       1.344       0.744       21,515            4,350        5.93%

  matmul   Bimodal        **72,298**   **1.156**   **0.865**    **9,772**          **278**   **93.99%**

  matmul   GShare             72,367       1.157       0.864        9,841              304       93.43%

  matmul   Tournament     **72,298**   **1.156**   **0.865**    **9,772**          **278**   **93.99%**

  fib      Static             44,699       1.474       0.679       14,366            1,597       49.98%

  fib      Bimodal            44,693       1.474       0.679       14,360            1,595       50.05%

  fib      GShare             40,742       1.343       0.744       10,409              278       91.29%

  fib      Tournament     **40,727**   **1.343**   **0.745**   **10,394**          **273**   **91.45%**
  -----------------------------------------------------------------------------------------------------

## Performance Metrics

The simulator uses the following metrics:

-   **Total execution cycles**

    `Cycles = Number of Instructions + 4 + Total Bubbles`

    The additional four cycles represent the initial fill latency of the
    five-stage pipeline.

-   **Total bubbles**

    `Total Bubbles = Data Stalls + Structural Stalls + Flush Bubbles`

-   **Cycles per Instruction (CPI)**

    `CPI = Total Cycles / Committed Instructions`

-   **Instructions per Cycle (IPC)**

    `IPC = Committed Instructions / Total Cycles`

-   **Flush bubbles**

    `Flush Bubbles = Branch Mispredictions × 3`

    Branches are resolved in the MEM stage. A misprediction therefore
    squashes three wrong-path instructions in IF, ID, and EX.

-   **Branch prediction accuracy**

    `Accuracy = ((Total Branches - Mispredictions) / Total Branches) × 100`

## Key Findings

1.  **Branch prediction significantly affects pipeline performance.**
    Compared with the static always-not-taken predictor, the Tournament
    predictor reduces execution cycles by 46.8% for `loop`, 23.4% for
    `sort`, 14.0% for `matmul`, and 8.9% for `fib`.
2.  **No single fixed predictor is best for every workload.** GShare
    performs particularly well on the loop and recursive Fibonacci
    traces, while Bimodal performs slightly better on the matrix
    multiplication trace.
3.  **The adaptive Tournament predictor is robust across the evaluated
    workloads.** It matches or exceeds the accuracy of the individual
    predictors on all four traces.
4.  **Other hazards become important once branch prediction improves.**
    Data stalls and structural stalls from the unified memory port
    remain significant sources of pipeline bubbles.
5.  **The simulator's cycle accounting was validated.** The reported
    runs satisfy `Cycles = Instructions + 4 + Total Bubbles`.

## Limitations

-   Evaluation is limited to four benchmark workloads.
-   The model is an in-order, single-issue pipeline.
-   Branches are resolved in the MEM stage, giving a fixed three-cycle
    misprediction penalty.
-   A unified memory port is modeled; caches are not included.
-   The simulator predicts branch direction only; branch target
    prediction using a Branch Target Buffer (BTB) is not modeled.
-   Predictor table-size and history-length sensitivity were not
    evaluated.
-   Hardware area and energy costs of the Tournament predictor were not
    quantified.

## Future Work

-   Explore earlier branch resolution in the ID or EX stage.
-   Model separate instruction and data memory ports.
-   Add cache and memory-hierarchy models.
-   Evaluate more advanced predictors, such as TAGE and perceptron-based
    predictors.
-   Study the effect of predictor table size and history length.
-   Expand the benchmark suite and estimate predictor area and energy.

## Input Trace Format

The simulator's trace loader reads CSV files with the following column
names:

``` csv
pc,mnemonic,rs1,rs2,rd,branch_taken,mem_read,mem_write
```

The program counter (`pc`) is interpreted as a hexadecimal value.
Register fields use register identifiers, and the branch and
memory-operation fields are represented as `1` or `0`.

## Interactive Demonstration

Try the interactive branch predictor simulator:

<https://branchpredictor.lovable.app>

## Team

-   Sai Vardhini Akula
-   Purva Makarand Kulkarni
-   Sysha Chugh
-   Irene Anna Wilson
-   Akshaya S S

------------------------------------------------------------------------

*Project report: Trace-Driven RISC-V Pipeline Simulation & Dynamic
Branch Prediction Analysis.*
