"use client";

import { useEffect, useState } from "react";
import snapshot from "@/content/contributionsSnapshot.json";
import { allContributionsUrl, contributionsReadmeUrl, parseContributions, type Contribution } from "@/lib/github/contributions";
import styles from "./OpenSourceContributions.module.css";

export function OpenSourceContributions() {
  const [items, setItems] = useState<Contribution[]>(snapshot.items as Contribution[]);
  const [refreshed, setRefreshed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    async function refresh() {
      try {
        const response = await fetch(`${contributionsReadmeUrl}?refresh=${Date.now()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("GitHub README unavailable");
        const updated = parseContributions(await response.text());
        if (controller.signal.aborted) return;
        setItems(updated);
        setRefreshed(true);
      } catch {
        // The saved list remains available during network or source failures.
      } finally {
        clearTimeout(timeout);
      }
    }

    void refresh();
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return <section className={styles.section} aria-labelledby="contributions-title" data-contributions>
    <div className={styles.inner}>
      <div className={styles.heading}>
        <h2 id="contributions-title">Open source contributions.</h2>
        <a href={allContributionsUrl} target="_blank" rel="noopener noreferrer">All pull requests ↗</a>
      </div>
      <ul className={styles.list}>
        {items.map(item => <li key={item.url}>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <span className={styles.repository}>{item.repository} <span>#{item.number}</span></span>
            <span className={styles.title}>{item.title}</span>
            <span className={styles.status} data-status={item.status}>{item.status}<span aria-hidden="true"> ↗</span></span>
          </a>
        </li>)}
      </ul>
      {items.length === 0 && <p className={styles.empty}>No pull requests are listed in the current README.</p>}
      <p className={styles.source} role="status">
        {refreshed ? "Updated from my GitHub README on this page load." : `Saved contributions · ${snapshot.updated}.`}
      </p>
    </div>
  </section>;
}
