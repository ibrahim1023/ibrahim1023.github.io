import { IntroSection } from "@/features/intro/IntroSection";
import { InferencePreview } from "@/features/inference/InferencePreview";
import { SettleDiffPreview } from "@/features/settle-diff/SettleDiffPreview";
import { VaultStewardPreview } from "@/features/vault-steward/VaultStewardPreview";

import { ProfileFooter } from "./ProfileFooter";
import { OpenSourceContributions } from "./OpenSourceContributions";
import { SiteHeader } from "./SiteHeader";
import styles from "./PortfolioExperience.module.css";

export function PortfolioExperience() {
  return <div className={styles.root} data-portfolio-experience>
    <SiteHeader />
    <main id="main">
      <IntroSection />
      <div id="work" className={styles.project} data-project-root="inference"><InferencePreview /></div>
      <div className={styles.project} data-project-root="settlediff"><SettleDiffPreview /></div>
      <div className={styles.project} data-project-root="vault-steward"><VaultStewardPreview /></div>
      <OpenSourceContributions />
    </main>
    <ProfileFooter />
  </div>;
}
