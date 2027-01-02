export interface SkillDefinition {
  canonical: string;
  aliases: string[];
  plainEnglish: string;
  whyItMatters: string;
  category: 'frontend' | 'backend' | 'data' | 'cloud' | 'testing' | 'product' | 'soft';
}

export const SKILL_TAXONOMY: SkillDefinition[] = [
  {
    canonical: 'React',
    aliases: ['react', 'reactjs', 'react.js'],
    plainEnglish: 'A popular JavaScript library for building interactive web user interfaces out of reusable components.',
    whyItMatters: 'Lets teams build fast, maintainable web apps without rewriting UI logic from scratch.',
    category: 'frontend',
  },
  {
    canonical: 'TypeScript',
    aliases: ['typescript', 'ts'],
    plainEnglish: 'JavaScript with strict type checking that catches bugs before the code ever runs.',
    whyItMatters: 'Prevents common runtime crashes and makes large codebases much safer to edit.',
    category: 'frontend',
  },
  {
    canonical: 'JavaScript',
    aliases: ['javascript', 'js', 'es6', 'ecmascript'],
    plainEnglish: 'The core programming language that makes web pages interactive in the browser.',
    whyItMatters: 'Essential foundation for almost every modern web frontend and many backends.',
    category: 'frontend',
  },
  {
    canonical: 'HTML/CSS',
    aliases: ['html', 'html5', 'css', 'css3', 'tailwind', 'tailwindcss', 'sass', 'scss'],
    plainEnglish: 'The structure (HTML) and visual styling/layout (CSS) of web pages.',
    whyItMatters: 'Determines how clean, responsive, and accessible the product looks on any screen.',
    category: 'frontend',
  },
  {
    canonical: 'Next.js',
    aliases: ['nextjs', 'next.js'],
    plainEnglish: 'A React framework that adds routing, server-side rendering, and full-stack capabilities.',
    whyItMatters: 'Helps web apps load faster and rank better on search engines.',
    category: 'frontend',
  },
  {
    canonical: 'Node.js',
    aliases: ['node', 'nodejs', 'node.js', 'express', 'expressjs'],
    plainEnglish: 'Running JavaScript on a server to handle APIs, databases, and background jobs.',
    whyItMatters: 'Lets teams use one language across both frontend and backend.',
    category: 'backend',
  },
  {
    canonical: 'Python',
    aliases: ['python', 'py', 'fastapi', 'django', 'flask'],
    plainEnglish: 'A readable, versatile programming language widely used for backends, automation, and AI/data work.',
    whyItMatters: 'Speeds up development for APIs, data pipelines, and machine learning.',
    category: 'backend',
  },
  {
    canonical: 'Java',
    aliases: ['java', 'spring', 'spring boot', 'springboot'],
    plainEnglish: 'A strongly typed, enterprise-grade language used for scalable backend services.',
    whyItMatters: 'Common in large systems that need high reliability and long-term maintainability.',
    category: 'backend',
  },
  {
    canonical: 'REST APIs',
    aliases: ['rest', 'rest api', 'rest apis', 'restful', 'api', 'apis', 'http'],
    plainEnglish: 'Standardized web endpoints that let frontend apps and services exchange data safely.',
    whyItMatters: 'Almost every modern app communicates with servers and third-party tools via APIs.',
    category: 'backend',
  },
  {
    canonical: 'GraphQL',
    aliases: ['graphql', 'apollo'],
    plainEnglish: 'An API query language where the client asks for the exact data fields it needs.',
    whyItMatters: 'Reduces over-fetching data on mobile and complex dashboards.',
    category: 'backend',
  },
  {
    canonical: 'SQL & Relational Databases',
    aliases: ['sql', 'postgresql', 'postgres', 'mysql', 'sqlite', 'relational database'],
    plainEnglish: 'Structured tables for storing and querying app data reliably (users, orders, records).',
    whyItMatters: 'Keeps core business data accurate, searchable, and consistent.',
    category: 'data',
  },
  {
    canonical: 'NoSQL / MongoDB',
    aliases: ['nosql', 'mongodb', 'dynamodb', 'firestore', 'redis'],
    plainEnglish: 'Flexible document or key-value databases suited for fast-changing or cached data.',
    whyItMatters: 'Great for high-speed caching, real-time feeds, or unstructured records.',
    category: 'data',
  },
  {
    canonical: 'Git & Version Control',
    aliases: ['git', 'github', 'gitlab', 'bitbucket', 'version control'],
    plainEnglish: 'Tracking code changes, collaborating via pull requests, and safely rolling back mistakes.',
    whyItMatters: 'Required on virtually every software team for safe collaboration.',
    category: 'cloud',
  },
  {
    canonical: 'Docker & Containers',
    aliases: ['docker', 'container', 'containers', 'kubernetes', 'k8s'],
    plainEnglish: 'Packaging an app and its dependencies into a portable box that runs the same everywhere.',
    whyItMatters: 'Eliminates "it works on my machine" bugs when deploying to production.',
    category: 'cloud',
  },
  {
    canonical: 'CI/CD',
    aliases: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'continuous integration', 'continuous deployment'],
    plainEnglish: 'Automated pipelines that test and deploy code whenever changes are pushed.',
    whyItMatters: 'Catches broken code early and makes releasing updates fast and repeatable.',
    category: 'cloud',
  },
  {
    canonical: 'Cloud (AWS / GCP / Azure)',
    aliases: ['aws', 'amazon web services', 'gcp', 'google cloud', 'azure', 'cloud', 's3', 'ec2', 'lambda'],
    plainEnglish: 'Renting servers, storage, and managed services online instead of buying physical hardware.',
    whyItMatters: 'Lets products scale up or down automatically as user traffic changes.',
    category: 'cloud',
  },
  {
    canonical: 'Automated Testing',
    aliases: ['testing', 'unit test', 'unit tests', 'jest', 'vitest', 'pytest', 'cypress', 'playwright', 'tdd'],
    plainEnglish: 'Writing scripts that automatically verify your code behaves correctly after every change.',
    whyItMatters: 'Gives teams confidence to ship fast without breaking existing features.',
    category: 'testing',
  },
  {
    canonical: 'Data Analysis & Visualization',
    aliases: ['pandas', 'numpy', 'excel', 'tableau', 'power bi', 'data analysis', 'analytics', 'matplotlib'],
    plainEnglish: 'Cleaning, summarizing, and charting numbers to answer business or product questions.',
    whyItMatters: 'Helps teams make decisions based on real evidence rather than guesswork.',
    category: 'data',
  },
  {
    canonical: 'Machine Learning / AI',
    aliases: ['machine learning', 'ml', 'ai', 'llm', 'openai', 'pytorch', 'tensorflow', 'scikit-learn', 'nlp', 'rag'],
    plainEnglish: 'Teaching software to spot patterns, make predictions, or process natural language.',
    whyItMatters: 'Powers smart search, recommendations, automation, and assistant features.',
    category: 'data',
  },
  {
    canonical: 'Agile & Cross-Team Collaboration',
    aliases: ['agile', 'scrum', 'kanban', 'jira', 'cross-functional', 'collaboration', 'stakeholder', 'communication'],
    plainEnglish: 'Working in short iterative cycles and communicating clearly with designers, PMs, and engineers.',
    whyItMatters: 'Keeps projects aligned with user needs and prevents costly misunderstandings.',
    category: 'soft',
  },
  {
    canonical: 'Accessibility & Performance',
    aliases: ['accessibility', 'a11y', 'wcag', 'performance', 'lighthouse', 'seo', 'responsive'],
    plainEnglish: 'Making apps usable for everyone (including screen readers) and fast on slower devices.',
    whyItMatters: 'Expands who can use the product and directly improves user retention.',
    category: 'frontend',
  },
];

export function findSkillsInText(text: string): SkillDefinition[] {
  const lower = text.toLowerCase();
  const matched: SkillDefinition[] = [];

  for (const skill of SKILL_TAXONOMY) {
    const found = skill.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
      return regex.test(lower);
    });
    if (found) {
      matched.push(skill);
    }
  }

  return matched;
}
