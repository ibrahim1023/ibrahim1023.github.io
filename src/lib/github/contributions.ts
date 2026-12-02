export const contributionsReadmeUrl = "https://raw.githubusercontent.com/ibrahim1023/ibrahim1023/main/README.md";
export const allContributionsUrl = "https://github.com/search?q=is%3Apr+author%3Aibrahim1023+sort%3Aupdated-desc&type=pullrequests";

export type Contribution = {
  number: number;
  title: string;
  repository: string;
  url: string;
  status: "Open" | "Merged" | "Closed";
};

export function parseContributions(readme: string): Contribution[] {
  const section = readme.match(/<!-- PRS:START -->([\s\S]*?)<!-- PRS:END -->/);
  if (!section?.[1]) throw new Error("Contribution section unavailable");
  if (section[1].trim() === "- No pull requests found.") return [];

  const contributions: Contribution[] = [];
  const seen = new Set<string>();
  for (const line of section[1].split("\n")) {
    const match = line.match(/^- \[(Open|Merged|Closed)\] \[#(\d+)\]\((https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/(\d+))\) (.+) in `([^`]+)`\s*$/);
    if (!match) continue;
    const [, status, number, url, repository, urlNumber, title, displayedRepository] = match;
    if (!status || !number || !url || !repository || !title || number !== urlNumber || repository !== displayedRepository || seen.has(url)) continue;
    seen.add(url);
    contributions.push({
      number: Number(number),
      title: title.replace(/\\([\\`*_[\]])/g, "$1"),
      repository,
      url,
      status: status as Contribution["status"],
    });
  }
  if (contributions.length === 0) throw new Error("No valid contributions in section");
  return contributions.slice(0, 6);
}
