import type { Task } from "../domain";
import { now as studioNow } from "../clock";

export const tasks: Task[] = [
  {
    id: "demo-draft-checklist",
    projectId: "offline-capture",
    title: "Draft the field test checklist",
    status: "in_progress",
    createdAt: studioNow().toISOString(),
  },
  {
    id: "demo-test-offline",
    projectId: "offline-capture",
    title: "Save an observation in airplane mode",
    status: "todo",
    createdAt: studioNow().toISOString(),
  },
];
