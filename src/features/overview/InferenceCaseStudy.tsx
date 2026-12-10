import { inferenceLinks, inferenceTradeoffs } from "@/content/inferenceContent";
import { withBasePath } from "@/lib/deployment/basePath";
import styles from "./PortfolioOverview.module.css";

export function InferenceCaseStudy() {
  return <>
    <section className={styles.hero} aria-labelledby="case-title">
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>01 / INFERENCE ENGINEERING</p>
        <h1 id="case-title">vLLM &amp; Inference Engineering</h1>
        <p className={styles.lead}>Why do token streams stall when long prompts arrive, and what does it cost to shorten those pauses?</p>
      </div>
      <div className={styles.artifact} aria-label="Recorded streaming pause">
        <p className={styles.artifactLabel}>RTX 3090 / DIAGNOSTIC TRACE · NOV 24, 2026</p>
        <div className={styles.artifactPair}><div><span>CLIENT EVENT PAUSE</span><strong>304 ms</strong><p>Between delivered streaming events.</p></div><div><span>ENGINE-OUTPUT INTERVAL</span><strong>291 ms</strong><p>The decoder was scheduled and emitted in both steps.</p></div></div>
        <p className={styles.artifactVerdict}>SHARED BATCH <span>2,032 prefill + 16 decode tokens</span></p>
      </div>
    </section>
    <div className={styles.content}>
      <section className={styles.storyRow}>
        <h2>What caused the stall?</h2>
        <div>
          <p>I tested 2,112 scheduler configurations with simulated model outputs and ran a separate set of 2,112 real requests across 12 replays on one RTX 3090.</p>
          <p>A diagnostic trace aligned the client pause with a gap between engine outputs. The decoder ran in both steps, and the batch that resumed the stream included work on long prompts. The measured interval can include time spent in the engine queue.</p>
        </div>
      </section>
      <section className={styles.storyRow}><h2>The tuning trade-off</h2><div>
        <table className={styles.measurements}><caption>November 24 burst workload · same GPU and model</caption><thead><tr><th scope="col">Metric</th><th scope="col">2,048 tokens</th><th scope="col">512 tokens</th></tr></thead><tbody>{inferenceTradeoffs.map(metric => <tr key={metric.label}><th scope="row">{metric.label}</th><td>{metric.reference}</td><td>{metric.tuned}</td></tr>)}</tbody></table>
        <p>In this workload, lowering the stock vLLM batch budget made streams pause for less time, but long prompts waited longer for their first token and overall throughput dipped.</p>
      </div></section>
      <section className={styles.storyRow}>
        <h2>When one slow decoder stalls another</h2>
        <div>
          <p>In a controlled test on three RTX 3060s, a per-decoder admission cap reduced median time to first token from 388 to 177 ms for a request headed to a healthy decoder. The follow-up showed where the rule would hold other work unnecessarily.</p>
          <div className={styles.links}>
            <a href={withBasePath("/projects/inference/nixl-contention.html")}>Read the NIXL case study ↗</a>
          </div>
        </div>
      </section>
      <section className={styles.storyRow}>
        <h2>Further reading</h2>
        <div>
          <div className={styles.links}>
            <a href={withBasePath("/evidence/vllm/measurements.json")}>Trace measurements ↗</a>
            <a href={withBasePath("/evidence/vllm/comparison.json")}>GPU replay summaries ↗</a>
            <a href={withBasePath("/evidence/vllm/scheduler-sweep.jsonl")}>Scheduler sweep ↗</a>
            <a href={inferenceLinks.benchReport}>InferenceBench report ↗</a>
          </div>
          <p>Related vLLM work: <a href={inferenceLinks.warmupPr}>#39169</a> and <a href={inferenceLinks.prefixPr}>#70785</a>.</p>
        </div>
      </section>
    </div>
  </>;
}
