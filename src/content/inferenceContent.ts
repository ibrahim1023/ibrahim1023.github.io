export const inferenceLinks = {
  warmupPr: "https://github.com/vllm-project/vllm/pull/39169",
  prefixPr: "https://github.com/vllm-project/vllm/pull/70785",
  bench: "https://github.com/ibrahim1023/inference-bench",
  benchReport: "https://github.com/ibrahim1023/inference-bench/blob/main/report.md",
} as const;

// Rounded from the November 24 burst replay in public/evidence/vllm/comparison.json.
export const inferenceTradeoffs = [
  { label: "p95 request-maximum decode gap", reference: "308 ms", tuned: "110 ms", referenceWidth: "100%", tunedWidth: "35.8%" },
  { label: "Long-prompt p95 TTFT", reference: "2.09 s", tuned: "3.46 s", referenceWidth: "60.5%", tunedWidth: "100%" },
  { label: "Output throughput", reference: "716 tok/s", tuned: "699 tok/s", referenceWidth: "100%", tunedWidth: "97.7%" },
] as const;
