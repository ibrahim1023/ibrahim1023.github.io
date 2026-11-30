"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectDetailsLink } from "@/components/projects/ProjectDetailsLink";
import { inferenceLinks, inferenceTradeoffs } from "@/content/inferenceContent";
import { withBasePath } from "@/lib/deployment/basePath";
import shared from "@/features/settle-diff/SettleDiffPreview.module.css";
import styles from "./InferencePreview.module.css";

export function InferencePreview() {
  const [view, setView] = useState("trace");
  const [replay, setReplay] = useState(0);
  const [started, setStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stageRef.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setStarted(true);
        observer.disconnect();
      }
    }, { threshold: .35 });
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  return <section className={shared.section} aria-labelledby="inference-title" data-inference-preview>
    <div className={shared.inner}>
      <div className={shared.copy}>
        <p className={shared.kicker}>01 / INFERENCE ENGINEERING</p>
        <h2 id="inference-title" className={styles.title}>vLLM &amp; Inference Engineering</h2>
        <p className={shared.descriptor}>What makes a token stream pause?</p>
        <p className={shared.summary}>I traced mixed prefill and decode workloads from scheduler decisions to client-visible stalls, then measured the cost of tuning stock settings.</p>
        <div className={shared.links}><ProjectDetailsLink slug="inference" inline /><a href={inferenceLinks.bench} target="_blank" rel="noopener noreferrer">InferenceBench ↗</a></div>
        <div className={shared.controls} aria-label="Inference evidence views">
          <button type="button" aria-pressed={view === "trace"} onClick={() => setView("trace")}><span>Trace the stall</span><strong>304 ms PAUSE</strong></button>
          <button type="button" aria-pressed={view === "tradeoffs"} onClick={() => setView("tradeoffs")}><span>Compare stock settings</span><strong>LATENCY TRADE-OFF</strong></button>
        </div>
        <button className={shared.replay} type="button" onClick={() => { setStarted(true); setReplay(value => value + 1); }} aria-label="Replay inference illustration">↺ Replay</button>
        <p className={styles.scope}>2,112 simulated scheduler configurations · 2,112 real GPU requests across 12 replays</p>
      </div>
      <div className={styles.stage} ref={stageRef} data-view={view} data-started={started} key={replay}>
        <p className={styles.context}>Recorded measurements · RTX 3090 · vLLM 0.33.0</p>
        <div className={styles.trace} hidden={view !== "trace"}>
          <div className={styles.traceHeader}><span>STREAMING PAUSE</span><span>Illustration of saved trace</span></div>
          <div className={styles.track}>
            <p>Client event delivery <strong>304 ms</strong></p>
            <div className={styles.rail}><span className={styles.tokens} aria-hidden="true">▏▏▏▏</span><span className={styles.pause}>pause between events</span><span className={styles.tokens} aria-hidden="true">▏▏▏▏</span></div>
          </div>
          <div className={styles.track}>
            <p>Consecutive engine outputs <strong>291 ms</strong></p>
            <div className={styles.rail}><span className={styles.endpoint}>1004</span><span className={styles.interval}>decoder scheduled in both steps</span><span className={styles.endpoint}>1005</span></div>
          </div>
          <div className={styles.batch}><span>RETURN BATCH</span><strong>2,032 prefill + 16 decode tokens</strong></div>
          <p className={styles.readout}>The pause aligned with a shared-batch delay.</p>
          <p className={styles.note}>Engine-output intervals include asynchronous queueing. They do not measure CUDA kernel duration.</p>
        </div>
        <div className={styles.comparison} hidden={view !== "tradeoffs"}>
          <p className={styles.legend}><span>Reference · 2,048-token batch budget</span><strong>Tuned · 512-token batch budget</strong></p>
          {inferenceTradeoffs.map(metric => <div className={styles.metric} key={metric.label}>
            <p>{metric.label}</p>
            <div><i style={{ width: metric.referenceWidth }} /><span>{metric.reference}</span></div>
            <div data-tuned><i style={{ width: metric.tunedWidth }} /><span>{metric.tuned}</span></div>
          </div>)}
          <p className={styles.note}>One matched round · burst arrivals · same model and GPU. A smaller batch budget shortened gaps while increasing time to first token for long prompts.</p>
        </div>
        <a className={styles.evidence} href={withBasePath("/evidence/vllm/measurements.json")} target="_blank" rel="noopener noreferrer">Inspect the measurements ↗</a>
      </div>
    </div>
  </section>;
}
