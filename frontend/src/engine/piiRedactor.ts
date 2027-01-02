import type { PIIFinding, RedactionResult } from '../types/career';

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g;
const URL_REGEX = /(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/[^\s,|)]+|github\.com\/[^\s,|)]+|[^\s,|)]+\.(?:dev|io|me|portfolio|vercel\.app|netlify\.app)(?:\/[^\s,|)]*)?)/gi;
const ADDRESS_REGEX = /\b\d{1,5}\s+[A-Za-z0-9.\s]{2,30}\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Way)\b\.?(?:,\s*[A-Za-z\s]+)?(?:,\s*[A-Z]{2}\s*\d{5})?/gi;

function maskPreview(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 4) return '****';
  return `${trimmed.slice(0, 2)}***${trimmed.slice(-2)}`;
}

/**
 * Redacts personal identifiable information (PII) from resume text before any
 * external processing, and produces a transparent audit of what was detected.
 */
export function redactPII(text: string): RedactionResult {
  let redacted = text;
  const findings: PIIFinding[] = [];

  const applyRegex = (
    regex: RegExp,
    type: PIIFinding['type'],
    label: string,
    replacement: string
  ) => {
    const matches = redacted.match(regex);
    if (matches && matches.length > 0) {
      findings.push({
        type,
        label,
        originalPreview: maskPreview(matches[0]),
        replacement,
        count: matches.length,
      });
      redacted = redacted.replace(regex, replacement);
    }
  };

  applyRegex(EMAIL_REGEX, 'email', 'Email Address', '[REDACTED_EMAIL]');
  applyRegex(PHONE_REGEX, 'phone', 'Phone Number', '[REDACTED_PHONE]');
  applyRegex(URL_REGEX, 'url', 'Personal Profile / Portfolio URL', '[REDACTED_URL]');
  applyRegex(ADDRESS_REGEX, 'address', 'Street Address', '[REDACTED_ADDRESS]');

  // Check first non-empty line: if it looks like a standalone full name (2-4 capitalized words, no digits/bullets)
  const lines = redacted.split(/\r?\n/);
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const isLikelyName =
      /^[A-Z][a-zA-Z'-]+(?:\s+[A-Z][a-zA-Z'.-]+){1,3}$/.test(line) &&
      !/^(SUMMARY|EXPERIENCE|EDUCATION|SKILLS|PROJECTS|OBJECTIVE|PROFILE|RESUME)$/i.test(line);
    if (isLikelyName) {
      findings.push({
        type: 'name_header',
        label: 'Candidate Name',
        originalPreview: maskPreview(line),
        replacement: '[CANDIDATE_NAME]',
        count: 1,
      });
      lines[i] = '[CANDIDATE_NAME]';
      break;
    }
  }

  redacted = lines.join('\n');

  const totalRedacted = findings.reduce((sum, f) => sum + f.count, 0);
  return {
    redactedText: redacted,
    findings,
    totalRedacted,
  };
}
