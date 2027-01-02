import type {
  ParsedResume,
  RequirementMatch,
  RequirementStatus,
  ResumeLine,
  RoleExplanation,
  SimpleSkillExplanation,
} from '../types/career';
import { findSkillsInText, SKILL_TAXONOMY } from './skillTaxonomy';

const STOPWORDS = new Set([
  'with', 'and', 'the', 'for', 'you', 'your', 'that', 'this', 'will', 'have',
  'from', 'into', 'able', 'work', 'working', 'experience', 'using', 'strong',
  'good', 'knowledge', 'understanding', 'skills', 'ability', 'build', 'building',
  'develop', 'developing', 'team', 'years', 'year', 'plus', 'preferred', 'required',
  'must', 'should', 'nice', 'bonus', 'familiarity', 'proficiency', 'hands',
]);

function tokenizeMeaningful(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function extractRoleMetadata(jdText: string): { roleTitle: string; company: string; seniority: string } {
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let roleTitle = 'Target Role';
  let company = 'Target Company';

  for (const line of lines.slice(0, 6)) {
    const titleMatch = line.match(/^(?:role|position|job\s*title|title)\s*:\s*(.+)$/i);
    if (titleMatch) {
      roleTitle = titleMatch[1].trim();
      continue;
    }
    const companyMatch = line.match(/^(?:company|organization|employer)\s*:\s*(.+)$/i);
    if (companyMatch) {
      company = companyMatch[1].trim();
      continue;
    }
    if (roleTitle === 'Target Role' && line.length < 70 && !line.endsWith('.')) {
      const atMatch = line.match(/^(.+?)\s+(?:at|@|-|–)\s+(.+)$/i);
      if (atMatch) {
        roleTitle = atMatch[1].trim();
        company = atMatch[2].trim();
      } else {
        roleTitle = line;
      }
    }
  }

  const lower = jdText.toLowerCase();
  let seniority = 'Mid-Level';
  if (/\b(intern|internship|student|co-op|entry[- ]level|junior|new grad|associate)\b/i.test(lower)) {
    seniority = 'Entry-Level / Intern';
  } else if (/\b(senior|sr\.?|staff|principal|lead)\b/i.test(lower)) {
    seniority = 'Senior / Lead';
  }

  return { roleTitle, company, seniority };
}

function simplifyRequirementText(req: string): string {
  const skills = findSkillsInText(req);
  if (skills.length > 0) {
    const names = skills.map((s) => s.canonical).join(' & ');
    return `They want hands-on proof you can use ${names} in real work: ${skills[0].plainEnglish}`;
  }

  const cleaned = req.replace(/^[•\-*▪\d.)\s]+/, '').trim();
  if (/^\d+\+?\s*years?/i.test(cleaned)) {
    return 'They are looking for practical time spent applying these skills on real projects or jobs.';
  }
  return `In plain words: be ready to show real examples of "${cleaned}".`;
}

export function buildRoleExplanation(jdText: string): RoleExplanation {
  const { roleTitle, company, seniority } = extractRoleMetadata(jdText);
  const jdSkills = findSkillsInText(jdText);

  const keySkillsExplained: SimpleSkillExplanation[] = jdSkills.slice(0, 8).map((s) => ({
    skill: s.canonical,
    plainEnglish: s.plainEnglish,
    whyItMatters: s.whyItMatters,
  }));

  const categories = new Set(jdSkills.map((s) => s.category));
  const dayToDay: string[] = [];

  if (categories.has('frontend')) {
    dayToDay.push('Build and polish user-facing screens, forms, and interactive flows.');
  }
  if (categories.has('backend')) {
    dayToDay.push('Design APIs, business logic, and server endpoints that keep the app reliable.');
  }
  if (categories.has('data')) {
    dayToDay.push('Store, query, or analyze data to power features and decisions.');
  }
  if (categories.has('cloud')) {
    dayToDay.push('Ship updates safely using version control, automated checks, and cloud tools.');
  }
  if (categories.has('testing')) {
    dayToDay.push('Write automated tests so new changes do not break existing features.');
  }
  if (categories.has('soft') || dayToDay.length === 0) {
    dayToDay.push('Collaborate with teammates, clarify requirements, and iterate based on feedback.');
  }

  const topSkillNames = jdSkills.slice(0, 4).map((s) => s.canonical);
  const plainSummary =
    topSkillNames.length > 0
      ? `This ${seniority.toLowerCase()} ${roleTitle} role focuses on building and maintaining software using ${topSkillNames.join(', ')}. Day to day, you will turn product goals into working features and collaborate with the team to ship reliable updates.`
      : `This ${seniority.toLowerCase()} ${roleTitle} role is looking for practical, verifiable experience matching the listed responsibilities and clear communication with the team.`;

  return {
    roleTitle,
    company,
    seniority,
    plainSummary,
    dayToDay,
    keySkillsExplained,
  };
}

function extractRequirementsList(jdText: string): Array<{ text: string; priority: 'required' | 'preferred' }> {
  const lines = jdText.split(/\r?\n/);
  const items: Array<{ text: string; priority: 'required' | 'preferred' }> = [];
  let inPreferredSection = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (/^(?:preferred|nice\s*to\s*have|bonus|plus|desired)\b/i.test(line)) {
      inPreferredSection = true;
      continue;
    }
    if (/^(?:required|requirements|qualifications|what\s*you(?:'ll|\s+will)\s*(?:need|bring)|must\s*have|responsibilities)\b/i.test(line)) {
      inPreferredSection = false;
      continue;
    }

    const isBullet = /^[•\-*▪◦–—]/.test(line) || /^\d+\.\s/.test(line);
    const cleaned = line.replace(/^[•\-*▪◦–—\d.)\s]+/, '').trim();

    if (cleaned.length < 12 || cleaned.length > 260) continue;

    const looksLikeRequirement =
      isBullet ||
      /\b(experience|proficient|familiar|knowledge|ability|strong|degree|years|build|design|write|collaborate)\b/i.test(cleaned) ||
      findSkillsInText(cleaned).length > 0;

    if (looksLikeRequirement) {
      const priority: 'required' | 'preferred' =
        inPreferredSection || /\b(preferred|nice to have|bonus|plus)\b/i.test(cleaned)
          ? 'preferred'
          : 'required';
      items.push({ text: cleaned, priority });
    }
  }

  // Deduplicate similar lines
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.text.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 14);
}

function scoreLineAgainstRequirement(
  reqText: string,
  reqSkills: string[],
  reqTokens: string[],
  line: ResumeLine
): { score: number; matchedSkills: string[] } {
  const lineSkills = findSkillsInText(line.text).map((s) => s.canonical);
  const matchedSkills = reqSkills.filter((rs) => lineSkills.includes(rs));

  const lineTokens = new Set(tokenizeMeaningful(line.text));
  const tokenHits = reqTokens.filter((t) => lineTokens.has(t));

  let score = 0;
  if (reqSkills.length > 0) {
    score += (matchedSkills.length / reqSkills.length) * 0.7;
  }
  if (reqTokens.length > 0) {
    score += (tokenHits.length / Math.max(reqTokens.length, 3)) * 0.3;
  }

  // Bonus if the proof is in experience or projects rather than just a raw skills list
  if (matchedSkills.length > 0 && (line.section === 'experience' || line.section === 'projects')) {
    score += 0.15;
  }

  // Check if requirement asks for years of experience
  const yearsReq = reqText.match(/(\d+)\+?\s*years?/i);
  if (yearsReq && matchedSkills.length === 0 && tokenHits.length === 0) {
    score = 0;
  }

  return { score: Math.min(score, 1), matchedSkills };
}

export function matchRequirements(jdText: string, resume: ParsedResume): RequirementMatch[] {
  const rawReqs = extractRequirementsList(jdText);

  return rawReqs.map((req, index) => {
    const reqSkillDefs = findSkillsInText(req.text);
    const reqSkills = reqSkillDefs.map((s) => s.canonical);
    const reqTokens = tokenizeMeaningful(req.text);

    let bestLine: ResumeLine | null = null;
    let bestScore = 0;
    let bestMatchedSkills: string[] = [];

    for (const line of resume.lines) {
      // Skip pure section headers
      if (!line.isBullet && line.text.length < 20 && findSkillsInText(line.text).length === 0) {
        continue;
      }
      const { score, matchedSkills } = scoreLineAgainstRequirement(req.text, reqSkills, reqTokens, line);
      if (score > bestScore) {
        bestScore = score;
        bestLine = line;
        bestMatchedSkills = matchedSkills;
      }
    }

    let status: RequirementStatus = 'missing';
    let explanation = '';

    if (bestLine && bestScore >= 0.55) {
      // If all required skills were only found in the skills section (no experience/project bullet), mark partial!
      const onlyInSkillsSection =
        bestLine.section === 'skills' && reqSkills.length > 0;
      if (onlyInSkillsSection) {
        status = 'partial';
        explanation = `Listed in your Skills section (${bestMatchedSkills.join(', ')}), but add a concrete project or work bullet showing how you used it.`;
      } else {
        status = 'met';
        explanation =
          bestMatchedSkills.length > 0
            ? `Directly supported by your resume (${bestMatchedSkills.join(', ')}).`
            : 'Directly supported by matching experience on your resume.';
      }
    } else if (bestLine && bestScore >= 0.22) {
      status = 'partial';
      const missingSkills = reqSkills.filter((s) => !bestMatchedSkills.includes(s));
      explanation =
        missingSkills.length > 0
          ? `Partial overlap found, but your resume does not yet show ${missingSkills.join(', ')}.`
          : 'Related experience found, though it could be made more explicit for this requirement.';
    } else {
      status = 'missing';
      bestLine = null;
      explanation =
        reqSkills.length > 0
          ? `Not found in your resume. Missing evidence for: ${reqSkills.join(', ')}.`
          : 'Not found in your uploaded resume.';
    }

    return {
      id: `req-${index + 1}`,
      requirementText: req.text,
      plainMeaning: simplifyRequirementText(req.text),
      priority: req.priority,
      status,
      matchedSkills: bestMatchedSkills,
      proofLine: bestLine ? bestLine.text : null,
      proofLineNumber: bestLine ? bestLine.lineNumber : null,
      proofSection: bestLine ? bestLine.section : null,
      explanation,
    };
  });
}

export function computeFitScore(requirements: RequirementMatch[]): {
  score: number;
  label: 'Strong Match' | 'Good Potential' | 'Partial Match' | 'Stretch Role';
  counts: { met: number; partial: number; missing: number };
} {
  if (requirements.length === 0) {
    return { score: 0, label: 'Stretch Role', counts: { met: 0, partial: 0, missing: 0 } };
  }

  let met = 0;
  let partial = 0;
  let missing = 0;
  let earnedWeight = 0;
  let totalWeight = 0;

  for (const r of requirements) {
    const w = r.priority === 'required' ? 1.5 : 1.0;
    totalWeight += w;
    if (r.status === 'met') {
      met++;
      earnedWeight += w;
    } else if (r.status === 'partial') {
      partial++;
      earnedWeight += w * 0.5;
    } else {
      missing++;
    }
  }

  const score = Math.round((earnedWeight / Math.max(totalWeight, 1)) * 100);
  let label: 'Strong Match' | 'Good Potential' | 'Partial Match' | 'Stretch Role' = 'Stretch Role';
  if (score >= 80) label = 'Strong Match';
  else if (score >= 60) label = 'Good Potential';
  else if (score >= 40) label = 'Partial Match';

  return { score, label, counts: { met, partial, missing } };
}

export { SKILL_TAXONOMY };
