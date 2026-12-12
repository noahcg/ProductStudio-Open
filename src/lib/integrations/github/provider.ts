import { cache } from "react";
import type { Activity, Project } from "@/lib/domain";
import type { GeneratedSignal } from "@/lib/signals/engine";
import { now as studioNow } from "@/lib/clock";
import { githubMode, githubRepoSlug, GITHUB_THRESHOLDS } from "./config";
import { liveRepoSnapshot } from "./client";
import type { GitHubProjectStatus, GitHubResult } from "./types";

const daysSince = (iso: string) =>
  Math.round((studioNow().getTime() - new Date(iso).getTime()) / 86_400_000);


function statusLabel(s: { connected: boolean; error?: boolean; idle: number; openPRs: number; commitsThisWeek: number }): string {
  if (s.error) return "Connection error";
  if (!s.connected) return "Not connected";
  if (s.commitsThisWeek > 0 && s.idle <= 7) return "Active this week";
  if (s.openPRs > 0) return `${s.openPRs} open PR${s.openPRs === 1 ? "" : "s"}`;
  if (s.idle >= GITHUB_THRESHOLDS.noActivityDays) return "No activity";
  return "Quiet";
}

/**
 * The GitHub provider — fetches live repo activity when connected, maps it into
 * Product Studio's activity feed + signals, and derives a per-project status.
 * GitHub never owns domain data; this only augments activity/signals/health.
 *
 * Cached per request so the multiple readers (feed, signals, health, cards)
 * share one fetch.
 */
export const getGitHub = cache(async (projects: Project[]): Promise<GitHubResult> => {
  const mode = githubMode();
  if (mode === "off") {
    return { mode, events: [], signals: [], statuses: {} };
  }

  const createdAt = studioNow().toISOString();
  const events: Activity[] = [];
  const signals: GeneratedSignal[] = [];
  const statuses: Record<string, GitHubProjectStatus> = {};

  const sig = (
    type: GeneratedSignal["type"],
    severity: GeneratedSignal["severity"],
    projectId: string | undefined,
    title: string,
    description: string,
    recommendation: string,
    metadata?: Record<string, unknown>
  ) =>
    signals.push({ id: `${type}:${projectId ?? "studio"}`, projectId, type, severity, title, description, recommendation, source: "github_integration", createdAt, metadata });

  try {
    for (const project of projects) {
      const repo = githubRepoSlug(project.repo);
      if (!repo) {
        statuses[project.id] = { projectId: project.id, connected: false, repos: [], commitsThisWeek: 0, openPRs: 0, label: "Not connected" };
        continue;
      }

      const snapshot = await liveRepoSnapshot(repo);
      const repos = [repo];
      for (const event of snapshot.events) {
        events.push({
          id: `gh-${project.id}-${repo}-${event.kind}-${event.whenIso}`,
          projectId: project.id,
          integration: "github",
          kind: event.kind,
          title: event.title,
          whenIso: event.whenIso,
          ok: event.ok,
        });
      }

      const { connected, commitsThisWeek, lastActivityIso } = snapshot;
      const openPRs = snapshot.openPullRequests.length;
      const idle = lastActivityIso ? daysSince(lastActivityIso) : Infinity;
      const oldestOpenPrDays = openPRs
        ? Math.max(...snapshot.openPullRequests.map((pr) => daysSince(pr.openedIso)))
        : undefined;

      statuses[project.id] = {
        projectId: project.id,
        connected,
        repos,
        lastActivityIso,
        commitsThisWeek,
        openPRs,
        oldestOpenPrDays,
        label: statusLabel({ connected, error: Boolean(snapshot.error), idle, openPRs, commitsThisWeek }),
      };

      if (connected && idle >= GITHUB_THRESHOLDS.noActivityDays) {
        const duration = Number.isFinite(idle) ? ` in ${idle} day${idle === 1 ? "" : "s"}` : "";
        sig("github_no_activity", "warning", project.id, `${project.name} has no recent GitHub activity`, `No repository activity${duration}.`, "Push work in progress or check the repo is still active.", { ...(duration ? { idleDays: idle } : {}), repos });
      }
      if (oldestOpenPrDays != null && oldestOpenPrDays > GITHUB_THRESHOLDS.stalePrDays) {
        sig("github_stale_pr", "watch", project.id, `${project.name} has a stale open PR`, `An open PR has been open for ${oldestOpenPrDays} days.`, "Review and merge or close the pull request.", { oldestOpenPrDays, openPRs, repos });
      }
      if (snapshot.error) {
        sig("github_repo_disconnected", "warning", project.id, `${repo} is disconnected`, `Could not reach the repository (${snapshot.error}).`, "Check the repo name and that the token has access.", { repo });
      }
    }

    return { mode, events, signals, statuses };
  } catch (err) {
    // Catastrophic failure (beyond per-repo errors): degrade to no GitHub data
    // and surface a single studio-level signal. Never throws to callers.
    return {
      mode,
      events: [],
      signals: [
        {
          id: "github_api_failure:studio",
          projectId: undefined,
          type: "github_api_failure",
          severity: "warning",
          title: "GitHub integration error",
          description: `The GitHub integration failed: ${(err as Error)?.message ?? "unknown error"}.`,
          recommendation: "Check the token, repo access, and network. Product Studio continues without GitHub data.",
          source: "github_integration",
          createdAt,
        },
      ],
      statuses: {},
    };
  }
});
