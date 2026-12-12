import type { Project } from "../domain";

export const projects: Project[] = [
  {
    id: "offline-capture",
    productId: "field-notes-demo",
    name: "Offline capture",
    tagline: "Record trail observations without a connection",
    status: "Active",
    progress: 0,
    nextMilestone: "Test a complete field session",
    openTasks: 2,
    blockers: 0,
    lastActivityIso: "",
    accent: "teal",
    icon: "sofa",
  },
];
