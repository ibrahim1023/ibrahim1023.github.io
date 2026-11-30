import { identity } from "@/content/portfolioContent";

import styles from "./IntroSection.module.css";

export function IntroSection() {
  return (
    <section className={styles.section} aria-label="Intro" data-intro>
      <p className={styles.role}>{identity.role}</p>
      <h1 className={styles.name}>{identity.framing}</h1>
      <p className={styles.framing}>I’m Ibrahim Arshad. My work spans LLM inference, agent infrastructure, and distributed systems.</p>
      <a className={styles.jump} href="#work">Explore selected work <span aria-hidden="true">↓</span></a>
    </section>
  );
}
