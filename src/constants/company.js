/**
 * Content for the public /company page. This repository is public: keep
 * internal notes, plans and figures in the git-ignored company/ folder.
 *
 * Each `id` matches a character in src/office/people.js.
 */
export const employees = [
  {
    id: "manager",
    nickname: "Jun",
    role: "Office Manager",
    job: "Takes my request, gives it to the right employee and checks the result.",
    handsOver: "A plain answer: what was done, and what still needs my decision.",
  },
  {
    id: "operations",
    nickname: "Inday",
    role: "Operations",
    job: "Checks every project and writes the status report.",
    handsOver: "A short report that starts with what needs a decision.",
  },
  {
    id: "developer",
    nickname: "Dodong",
    role: "Developer",
    job: "Fixes bugs and builds features, one project at a time.",
    handsOver: "A separate branch with tests, never a change to the live site.",
  },
  {
    id: "reviewer",
    nickname: "Tess",
    role: "Reviewer",
    job: "Tests the developer's work and looks for what could go wrong.",
    handsOver: "A verdict: ready, ready after fixes, or not ready.",
  },
  {
    id: "marketer",
    nickname: "Jepoy",
    role: "Marketer",
    job: "Drafts posts and promos for each project's own audience.",
    handsOver: "Drafts only. Nothing is posted without approval.",
  },
  {
    id: "support",
    nickname: "Weng",
    role: "Support",
    job: "Writes user guides and reply drafts in plain language.",
    handsOver: "Steps a member can follow on a phone.",
  },
  {
    id: "librarian",
    nickname: "Bong",
    role: "Librarian",
    job: "Keeps the company wiki correct so the others work from facts.",
    handsOver: "Pages that name their sources.",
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
