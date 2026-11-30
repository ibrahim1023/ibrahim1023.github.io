import { inferenceLinks, inferenceTradeoffs } from "@/content/inferenceContent";
import { withBasePath } from "@/lib/deployment/basePath";
import styles from "./PortfolioOverview.module.css";

export function InferenceCaseStudy() {
  return <>
    <section className={styles.hero} aria-labelledby="case-title">
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>01 / INFERENCE ENGINEERING</p>
        <h1 id="case-title">vLLM &amp; Inference Engineering</h1>
        <p className={styles.lead}>Investigating mixed prefill/decode workloads, streaming stalls, and the latency costs of stock configuration tuning.</p>
        <div className={styles.links}><a href={withBasePath("/evidence/vllm/measurements.json")}>Measurement record ↗</a><a href={inferenceLinks.bench}>InferenceBench ↗</a></div>
      </div>
      <div className={styles.artifact} aria-label="Recorded streaming pause">
        <p className={styles.artifactLabel}>RTX 3090 / DIAGNOSTIC TRACE · NOV 24, 2026</p>
        <div className={styles.artifactPair}><div><span>CLIENT EVENT PAUSE</span><strong>304 ms</strong><p>Between delivered streaming events.</p></div><div><span>ENGINE-OUTPUT INTERVAL</span><strong>291 ms</strong><p>The decoder was scheduled and emitted in both steps.</p></div></div>
        <p className={styles.artifactVerdict}>SHARED BATCH <span>2,032 prefill + 16 decode tokens</span></p>
      </div>
    </section>
    <div className={styles.content}>
      <section className={styles.storyRow}><h2>The question</h2><p>Long prompts can arrive while other requests are decoding. I investigated whether pauses came from scheduling skips, KV pressure, shared batch execution, or client delivery, and how existing controls changed the outcome.</p></section>
      <section className={styles.storyRow}><h2>Scheduler experiments</h2><div><p>I exercised the real scheduler across 2,112 configurations with simulated model outputs. The sweep varied arrival patterns, KV capacity, prefix caching, fixed/adaptive chunk caps, active limits, and watermarks. These runs measured scheduler steps, preemptions, and replayed positions. They establish scheduling behavior rather than GPU latency.</p><div className={styles.links}><a href={withBasePath("/evidence/vllm/scheduler-sweep.jsonl")}>2,112 saved configurations ↗</a></div></div></section>
      <section className={styles.storyRow}><h2>Real GPU replay</h2><div><p>On one RTX 3090, stock vLLM 0.33.0 served pinned Qwen3-4B-Instruct-2507 BF16. One matched round covered six settings and burst/spaced arrivals, with 176 requests per replay. All 2,112 requests across 12 replays completed with exact input/output lengths. Each replay sent 32 long prompts during active decode; recorded preemptions were zero.</p><p>A separate 66-request diagnostic aligned 275 pauses over 100 ms across 17 decode streams with consecutive engine completions. One final stream lost 26 buffered trace records at shutdown and was excluded. The representative 304 ms client pause overlapped a 291 ms engine-output interval. Asynchronous queueing prevents interpreting this interval as CUDA kernel duration.</p><div className={styles.links}><a href={withBasePath("/evidence/vllm/measurements.json")}>Trace observations &amp; provenance ↗</a></div></div></section>
      <section className={styles.storyRow}><h2>The tuning trade-off</h2><div>
        <p>Reducing the total batch-token budget from 2,048 to 512 shortened burst streaming gaps while delaying long prompts and slightly reducing throughput.</p>
        <table className={styles.measurements}><caption>November 24 burst workload · same GPU and model</caption><thead><tr><th scope="col">Metric</th><th scope="col">2,048 tokens</th><th scope="col">512 tokens</th></tr></thead><tbody>{inferenceTradeoffs.map(metric => <tr key={metric.label}><th scope="row">{metric.label}</th><td>{metric.reference}</td><td>{metric.tuned}</td></tr>)}</tbody></table>
        <p>This is a measured stock-configuration trade-off. The investigation produced no novel scheduler and supports no unconditional performance improvement. It covers one matched round on one GPU; the diagnostic is separate from the throughput comparison. I held the proposed scheduler patch because the predeclared burst-specific gate did not clear in the configurations that met both performance guardrails.</p>
        <div className={styles.links}><a href={withBasePath("/evidence/vllm/comparison.json")}>All 12 replay summaries ↗</a></div>
      </div></section>
      <section className={styles.storyRow}><h2>Upstream contributions</h2><div className={styles.results}>
        <article><span>MERGED</span><h3>Align GDN prefill warmup</h3><p>PR #39169 aligns warmup with the real prefill path. The original Blackwell/Qwen3.5 issue was not reproduced end-to-end locally.</p><a href={inferenceLinks.warmupPr}>vLLM PR #39169 ↗</a></article>
        <article><span>OPEN · CHECKED NOV 30, 2026</span><h3>Refresh stale PP prefill estimates</h3><p>PR #70785 invalidates memoized prefix estimates after cache loss. The focused CPU suite passed 18 cases; two-worker CPU inference preserved generated token IDs. CUDA asynchronous PP performance remains unmeasured.</p><a href={inferenceLinks.prefixPr}>vLLM PR #70785 ↗</a></article>
      </div></section>
      <section className={styles.storyRow}><h2>InferenceBench</h2><div><p>I also built a single-stream MLX benchmark on Apple M4 Pro using 4-bit Llama-3.2-3B. With one warmup and three measured runs per workload, median TTFT increased from 156.68 ms at 128 prompt tokens to 2,352.46 ms at 2,048. Median decode rate changed from 117.08 to 102.47 tok/s; peak MLX allocated memory changed from 2.061 to 2.617 GiB. Output caps also differed, so total latency cannot isolate prompt-length effects.</p><div className={styles.links}><a href={inferenceLinks.bench}>Repository ↗</a><a href={inferenceLinks.benchReport}>Report &amp; measurement protocol ↗</a></div></div></section>
    </div>
  </>;
}
