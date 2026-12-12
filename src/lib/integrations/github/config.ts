/**
 * GitHub integration configuration.
 *
 * GitHub is an integration source — NOT the source of truth. It only feeds the
 * activity feed, signals, and health/focus momentum. Projects, milestones,
 * roadmaps, decisions, and focus remain owned by Product Studio.
 */

export type GitHubMode = "live" | "off";

/**
 * Resolve the GitHub mode:
 *  - `GITHUB_MODE` env wins if set (live | off)
 *  - else `live` when a `GITHUB_TOKEN` is present
 *  - else `off` so no activity is invented before the integration is connected
 */
export function githubMode(): GitHubMode {
  const explicit = process.env.GITHUB_MODE as GitHubMode | undefined;
  if (explicit === "live" || explicit === "off") return explicit;
  return process.env.GITHUB_TOKEN ? "live" : "off";
}

export function githubToken(): string | undefined {
  return process.env.GITHUB_TOKEN;
}

/** Accept an owner/repo slug or a direct GitHub repository URL. */
export function githubRepoSlug(value: string | undefined): string | undefined {
  const slug = value?.trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\/$/, "");
  if (!slug) return undefined;
  const match = /^([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)$/.exec(slug);
  if (!match || match[2] === "." || match[2] === "..") return undefined;
  return slug;
}

// Thresholds for GitHub-derived signals.
export const GITHUB_THRESHOLDS = {
  noActivityDays: 14, // warning: no repo activity in N days
  stalePrDays: 7, // watch: open PR older than N days
} as const;
