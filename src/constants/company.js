/**
 * Content for the public /company page. This repository is public: keep
 * internal notes, plans and figures in the git-ignored company/ folder.
 *
 * `colors` dress each character in the pixel office (PixelOffice.jsx).
 */
export const employees = [
  {
    id: "operations",
    role: "Operations",
    job: "Checks every project and writes the status report.",
    handsOver: "A short report that starts with what needs a decision.",
    colors: { shirt: "#38a3a5", hair: "#3b2a20", skin: "#e0a878" },
  },
  {
    id: "developer",
    role: "Developer",
    job: "Fixes bugs and builds features, one project at a time.",
    handsOver: "A separate branch with tests, never a change to the live site.",
    colors: { shirt: "#4c8f4f", hair: "#17191f", skin: "#c98d5e" },
  },
  {
    id: "reviewer",
    role: "Reviewer",
    job: "Tests the developer's work and looks for what could go wrong.",
    handsOver: "A verdict: ready, ready after fixes, or not ready.",
    colors: { shirt: "#c2504a", hair: "#5a3420", skin: "#f0c39a" },
  },
  {
    id: "marketer",
    role: "Marketer",
    job: "Drafts posts and promos for each project's own audience.",
    handsOver: "Drafts only. Nothing is posted without approval.",
    colors: { shirt: "#d98032", hair: "#17191f", skin: "#e0a878" },
  },
  {
    id: "support",
    role: "Support",
    job: "Writes user guides and reply drafts in plain language.",
    handsOver: "Steps a member can follow on a phone.",
    colors: { shirt: "#d3b03c", hair: "#70421f", skin: "#c98d5e" },
  },
  {
    id: "librarian",
    role: "Librarian",
    job: "Keeps the company wiki correct so the others work from facts.",
    handsOver: "Pages that name their sources.",
    colors: { shirt: "#8465b8", hair: "#2b2b33", skin: "#f0c39a" },
  },
];

export const ventures = [
  {
    name: "CMS Step & Shine",
    kind: "Class booking",
    description:
      "Members of a step dance studio book a pad from their phone. The studio handles schedules, cash and approvals from one screen.",
    url: "https://cms-step-shine-booking.vercel.app/",
    slug: "cms-step-shine",
  },
  {
    name: "Kanhai Trust Cooperative",
    kind: "Sinking fund",
    description:
      "A members-only app for a savings group: contributions, loans and year-end payouts, with a record of every change.",
  },
  {
    name: "CMS Essentials",
    kind: "Neighborhood store",
    description:
      "Residents of Casa Mira South order everyday products from their phone and get them delivered inside the subdivision.",
    url: "https://www.cmsessentials.com",
  },
  {
    name: "FitnessFlowHub",
    kind: "Booking platform",
    description:
      "Fitness instructors get their own booking page, class schedule and client list without building a website.",
    url: "https://fitnessflowhub.app/",
    slug: "fitnessflowhub",
  },
];
