import type { ParsedResume, WeakPointAnalysis } from '../types/career';
import { findSkillsInText } from './skillTaxonomy';

const WEAK_OPENER_MAP: Array<{ pattern: RegExp; replacement: string; label: string }> = [
  { pattern: /^worked\s+on\s+/i, replacement: 'Built and maintained ', label: 'Weak opener ("Worked on")' },
  { pattern: /^helped\s+(?:with|to)?\s*/i, replacement: 'Collaborated on ', label: 'Passive opener ("Helped with")' },
  { pattern: /^assisted\s+(?:with|in)?\s*/i, replacement: 'Supported ', label: 'Passive opener ("Assisted")' },
  { pattern: /^responsible\s+for\s+/i, replacement: 'Managed ', label: 'Passive phrase ("Responsible for")' },
  { pattern: /^participated\s+in\s+/i, replacement: 'Contributed to ', label: 'Passive opener ("Participated in")' },
  { pattern: /^was\s+tasked\s+with\s+/i, replacement: 'Executed ', label: 'Passive voice ("Was tasked with")' },
  { pattern: /^handled\s+/i, replacement: 'Coordinated ', label: 'Vague verb ("Handled")' },
  { pattern: /^did\s+/i, replacement: 'Completed ', label: 'Vague verb ("Did")' },
  { pattern: /^made\s+/i, replacement: 'Created ', label: 'Weak verb ("Made")' },
  { pattern: /^used\s+/i, replacement: 'Applied ', label: 'Tool-first opener ("Used")' },
];

const HAS_METRIC_REGEX = /\b\d+(?:\.\d+)?%|\$\d+|\b\d+\+?\s*(?:users?|customers?|requests?|ms|seconds?|minutes?|hours?|days?|weeks?|pages?|endpoints?|tests?|bugs?|students?|members?)\b/i;

function stripBulletPrefix(line: string): string {
  return line.replace(/^[•\-*▪◦–—\d.)\s]+/, '').trim();
}

function extractPreservedFacts(text: string): string[] {
  const facts = new Set<string>();
  for (const skill of findSkillsInText(text)) {
    facts.add(skill.canonical);
  }
  const numbers = text.match(/\b\d+(?:\.\d+)?%?\b/g);
  if (numbers) {
    numbers.forEach((n) => facts.add(n));
  }
  return Array.from(facts);
}

/**
 * Verifies that a rewritten bullet does not introduce any new numbers or
 * taxonomy skills that were not present in the original resume line.
 */
export function verifyFactPreservation(original: string, rewritten: string): boolean {
  const origSkills = new Set(findSkillsInText(original).map((s) => s.canonical));
  const newSkills = findSkillsInText(rewritten).map((s) => s.canonical);
  for (const skill of newSkills) {
    if (!origSkills.has(skill)) return false;
  }

  // Strip bracketed user placeholders like [add real metric...] before checking numbers
  const withoutPlaceholders = rewritten.replace(/\[[^\]]*\]/g, '');
  const origNums = new Set(original.match(/\b\d+(?:\.\d+)?%?\b/g) ?? []);
  const newNums = withoutPlaceholders.match(/\b\d+(?:\.\d+)?%?\b/g) ?? [];
  for (const num of newNums) {
    if (!origNums.has(num)) return false;
  }

  return true;
}

export function analyzeWeakPoints(resume: ParsedResume): WeakPointAnalysis[] {
  const results: WeakPointAnalysis[] = [];

  for (const line of resume.lines) {
    const isContentBullet =
      line.isBullet &&
      (line.section === 'experience' || line.section === 'projects' || line.section === 'other');

    if (!isContentBullet) continue;

    const clean = stripBulletPrefix(line.text);
    if (clean.length < 10) continue;

    const issues: string[] = [];
    let rewritten = clean;
    let changedOpener = false;

    for (const rule of WEAK_OPENER_MAP) {
      if (rule.pattern.test(rewritten)) {
        issues.push(rule.label);
        rewritten = rewritten.replace(rule.pattern, rule.replacement);
        changedOpener = true;
        break;
      }
    }

    const hasMetric = HAS_METRIC_REGEX.test(clean);
    if (!hasMetric) {
      issues.push('No measurable outcome or scale');
    }

    const wordCount = clean.split(/\s+/).length;
    if (wordCount < 7) {
      issues.push('Very brief — lacks context on how or why');
    }

    if (issues.length === 0) continue;

    // Ensure first letter is capitalized
    rewritten = rewritten.charAt(0).toUpperCase() + rewritten.slice(1);
    if (rewritten.endsWith('.')) {
      rewritten = rewritten.slice(0, -1);
    }

    let needsUserMetric = false;
    if (!hasMetric) {
      rewritten = `${rewritten}, resulting in [add real outcome or metric if known, e.g., % faster or # users]`;
      needsUserMetric = true;
    }

    if (!changedOpener && wordCount < 7) {
      rewritten = `${rewritten} [clarify specific scope or purpose from your actual work]`;
    }

    rewritten = `${rewritten}.`;

    // Safety guard: guarantee no invented skills or numbers
    if (!verifyFactPreservation(clean, rewritten)) {
      rewritten = `${clean} [add real outcome or metric if known]`;
    }

    const rationaleParts: string[] = [];
    if (changedOpener) {
      rationaleParts.push('Replaced passive/vague phrasing with a clearer action verb.');
    }
    if (needsUserMetric) {
      rationaleParts.push(
        'Added a bracketed placeholder for a real outcome — left blank so no numbers are ever invented.'
      );
    }
    if (wordCount < 7) {
      rationaleParts.push('Flagged for more real-world context.');
    }

    results.push({
      id: `wp-${line.lineNumber}`,
      lineNumber: line.lineNumber,
      section: line.section,
      originalLine: line.text,
      issues,
      rewrittenLine: rewritten,
      preservedFacts: extractPreservedFacts(clean),
      needsUserMetric,
      rationale: rationaleParts.join(' '),
    });
  }

  return results;
}
