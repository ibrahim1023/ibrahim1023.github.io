import { PortfolioOverview } from "@/features/overview/PortfolioOverview";

export const metadata = {
  title: "vLLM & Inference Engineering — Ibrahim Arshad",
  description: "Measured streaming stalls and stock configuration trade-offs in mixed prefill/decode workloads.",
  alternates: { canonical: "/projects/inference/" },
};

export default function Page() {
  return <PortfolioOverview project="inference" />;
}
