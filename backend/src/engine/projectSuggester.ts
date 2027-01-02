import type { MiniProjectSuggestion, RequirementMatch } from '../types/career.js';
import { findSkillsInText } from './skillTaxonomy.js';

interface ProjectBlueprint {
  title: string;
  timeEstimate: string;
  goal: string;
  steps: string[];
  deliverable: string;
  resumeBulletTemplate: string;
}

const PROJECT_BLUEPRINTS: Record<string, ProjectBlueprint> = {
  TypeScript: {
    title: 'Type-Safe Task & Budget Tracker',
    timeEstimate: '2–3 hours',
    goal: 'Convert a small JavaScript app or build a clean React + TypeScript state manager with strict interfaces.',
    steps: [
      'Define strict TypeScript interfaces for items, filters, and API responses.',
      'Enable `"strict": true` in tsconfig.json and eliminate all `any` types.',
      'Add discriminated unions for loading, success, and error states.',
    ],
    deliverable: 'GitHub repo with zero TypeScript compiler errors and a short README.',
    resumeBulletTemplate:
      'Built a type-safe task tracker in React and TypeScript with strict interfaces, eliminating [X] runtime type bugs.',
  },
  'Automated Testing': {
    title: 'Unit & Component Test Suite for an Existing Project',
    timeEstimate: '2–3 hours',
    goal: 'Add automated unit and UI tests to one of your existing GitHub projects using Vitest or Jest.',
    steps: [
      'Install Vitest and Testing Library in an existing repo.',
      'Write 8–10 unit tests covering edge cases (empty inputs, invalid data, state updates).',
      'Add an `npm test` script and document test coverage in the README.',
    ],
    deliverable: 'Passing test suite screenshot + test files committed to GitHub.',
    resumeBulletTemplate:
      'Added [X] automated unit and integration tests using Vitest, verifying core workflows and edge cases.',
  },
  'Docker & Containers': {
    title: 'Containerize a Full-Stack App with Docker Compose',
    timeEstimate: '2–4 hours',
    goal: 'Package a frontend/API app so anyone can run it locally with a single `docker compose up` command.',
    steps: [
      'Write a multi-stage `Dockerfile` for your app to keep the image small.',
      'Create a `docker-compose.yml` connecting the app service and a database service.',
      'Verify a clean build and document the 1-command startup in README.md.',
    ],
    deliverable: 'Working Dockerfile + docker-compose.yml in a public repo.',
    resumeBulletTemplate:
      'Containerized a web application and database using Docker and Docker Compose for reproducible local setup.',
  },
  'CI/CD': {
    title: 'Automated GitHub Actions Build & Test Pipeline',
    timeEstimate: '1–2 hours',
    goal: 'Set up a GitHub Actions workflow that automatically lints, tests, and builds on every pull request.',
    steps: [
      'Create `.github/workflows/ci.yml` triggered on `push` and `pull_request`.',
      'Run dependency install, linter, unit tests, and production build.',
      'Open a test PR to confirm the green check badge appears automatically.',
    ],
    deliverable: 'Green GitHub Actions workflow run + CI badge in README.',
    resumeBulletTemplate:
      'Configured a GitHub Actions CI pipeline to automatically run linting, tests, and builds on every pull request.',
  },
  'SQL & Relational Databases': {
    title: 'Normalized Expense & Analytics Schema in PostgreSQL/SQLite',
    timeEstimate: '3–4 hours',
    goal: 'Design a relational schema with foreign keys, indexes, and aggregate queries.',
    steps: [
      'Create 3 related tables (users, categories, transactions) with foreign key constraints.',
      'Write 5 SQL queries using `JOIN`, `GROUP BY`, and date filtering.',
      'Add an index on frequently queried columns and document the schema diagram.',
    ],
    deliverable: 'SQL migration + seed script + query examples in GitHub.',
    resumeBulletTemplate:
      'Designed a normalized relational SQL schema with foreign keys and aggregate queries for [app name].',
  },
  'Cloud (AWS / GCP / Azure)': {
    title: 'Deploy a Static + Serverless API App to the Cloud',
    timeEstimate: '3–4 hours',
    goal: 'Deploy a live web app and serverless endpoint on AWS/GCP/Cloudflare free tier.',
    steps: [
      'Host a static frontend on S3/Cloudflare Pages or Vercel.',
      'Deploy one serverless function (e.g. health/contact endpoint) with environment variables.',
      'Document architecture and live URL in your README.',
    ],
    deliverable: 'Live deployed URL + simple architecture diagram.',
    resumeBulletTemplate:
      'Deployed a web application and serverless API endpoint to [Cloud Provider], serving [X] live requests.',
  },
  GraphQL: {
    title: 'GraphQL Book/Course Catalog API',
    timeEstimate: '3–4 hours',
    goal: 'Build a small GraphQL server with queries, mutations, and typed schema.',
    steps: [
      'Define GraphQL types, queries, and one mutation in schema.',
      'Implement resolvers backed by in-memory JSON or SQLite.',
      'Test queries in GraphQL Playground / Apollo Sandbox.',
    ],
    deliverable: 'Runnable GraphQL API repo with example queries in README.',
    resumeBulletTemplate:
      'Implemented a GraphQL API with typed schemas, queries, and mutations for [project name].',
  },
  'REST APIs': {
    title: 'CRUD REST API with Validation & Error Handling',
    timeEstimate: '2–3 hours',
    goal: 'Build a clean RESTful API with proper HTTP status codes, input validation, and clear docs.',
    steps: [
      'Create GET, POST, PATCH, DELETE endpoints for one resource.',
      'Validate request payloads and return consistent 400/404/200 JSON responses.',
      'Add curl or Postman examples to the README.',
    ],
    deliverable: 'Public API repo with example requests and responses.',
    resumeBulletTemplate:
      'Built a RESTful API with input validation and structured error handling across [X] endpoints.',
  },
  'Accessibility & Performance': {
    title: 'Lighthouse 95+ Accessibility & Speed Audit',
    timeEstimate: '1–2 hours',
    goal: 'Audit an existing web project with Chrome Lighthouse and fix real accessibility and performance issues.',
    steps: [
      'Run Lighthouse on your app and record baseline Accessibility & Performance scores.',
      'Fix semantic HTML, ARIA labels, keyboard navigation, and image sizing.',
      'Re-run Lighthouse and include before/after screenshots in README.',
    ],
    deliverable: 'PR with accessibility fixes + before/after Lighthouse scores.',
    resumeBulletTemplate:
      'Improved web accessibility and Lighthouse performance score from [X] to [Y] using semantic HTML and ARIA.',
  },
};

export function suggestProjectsForGaps(requirements: RequirementMatch[]): MiniProjectSuggestion[] {
  const gaps = requirements.filter((r) => r.status === 'missing');
  const partials = requirements.filter((r) => r.status === 'partial');
  const targets = gaps.length > 0 ? gaps : partials.slice(0, 3);

  const seenSkills = new Set<string>();
  const suggestions: MiniProjectSuggestion[] = [];

  for (const req of targets) {
    const skillsInReq = findSkillsInText(req.requirementText).map((s) => s.canonical);
    const missingSkills = skillsInReq.filter((s) => !req.matchedSkills.includes(s));
    const targetSkill = missingSkills[0] || skillsInReq[0] || 'Core Role Skill';

    if (seenSkills.has(targetSkill)) continue;
    seenSkills.add(targetSkill);

    const blueprint = PROJECT_BLUEPRINTS[targetSkill];
    if (blueprint) {
      suggestions.push({
        id: `proj-${suggestions.length + 1}`,
        skill: targetSkill,
        priority: req.priority === 'required' ? 'high' : 'medium',
        title: blueprint.title,
        timeEstimate: blueprint.timeEstimate,
        goal: blueprint.goal,
        steps: blueprint.steps,
        deliverable: blueprint.deliverable,
        resumeBulletAfterCompletion: blueprint.resumeBulletTemplate,
      });
    } else {
      const shortReq = req.requirementText.slice(0, 70);
      suggestions.push({
        id: `proj-${suggestions.length + 1}`,
        skill: targetSkill,
        priority: req.priority === 'required' ? 'high' : 'medium',
        title: `Focused Mini-Project: ${targetSkill}`,
        timeEstimate: '2–4 hours',
        goal: `Build a small, verifiable demo specifically addressing: "${shortReq}".`,
        steps: [
          `Pick one realistic user scenario that requires ${targetSkill}.`,
          'Build a minimal working prototype (no extra fluff) and push it to GitHub.',
          'Write a clear README explaining the problem, your solution, and how to run it.',
        ],
        deliverable: 'Public GitHub repository with setup instructions and screenshots.',
        resumeBulletAfterCompletion: `Built a ${targetSkill} prototype demonstrating [specific capability], verified with [real outcome].`,
      });
    }
  }

  return suggestions.slice(0, 6);
}
