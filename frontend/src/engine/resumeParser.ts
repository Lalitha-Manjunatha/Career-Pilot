import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import type { ParsedResume, ResumeLine, ResumeSection } from '../types/career';
import { findSkillsInText } from './skillTaxonomy';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const SECTION_PATTERNS: Array<{ section: ResumeSection; pattern: RegExp }> = [
  { section: 'summary', pattern: /^(?:summary|profile|objective|about\s*me)$/i },
  { section: 'experience', pattern: /^(?:experience|work\s*experience|employment|internships?|professional\s*experience)$/i },
  { section: 'projects', pattern: /^(?:projects?|academic\s*projects?|personal\s*projects?|selected\s*projects?)$/i },
  { section: 'skills', pattern: /^(?:skills?|technical\s*skills?|technologies|tools|core\s*competencies)$/i },
  { section: 'education', pattern: /^(?:education|academic\s*background|certifications?|coursework)$/i },
];

function detectSectionHeader(line: string): ResumeSection | null {
  const cleaned = line.replace(/[:\-–—_]+$/g, '').trim();
  if (cleaned.length > 40) return null;
  for (const { section, pattern } of SECTION_PATTERNS) {
    if (pattern.test(cleaned)) {
      return section;
    }
  }
  return null;
}

export function parseResumeText(rawText: string, fileName = 'pasted-resume.txt'): ParsedResume {
  const rawLines = rawText.split(/\r?\n/);
  const lines: ResumeLine[] = [];
  let currentSection: ResumeSection = 'header';
  const sectionsSet = new Set<ResumeSection>();

  rawLines.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const detected = detectSectionHeader(trimmed);
    if (detected) {
      currentSection = detected;
      sectionsSet.add(detected);
      lines.push({
        lineNumber: idx + 1,
        text: trimmed,
        section: currentSection,
        isBullet: false,
      });
      return;
    }

    const isBullet = /^[•\-*▪◦–—]/.test(trimmed) || /^\d+\.\s/.test(trimmed);
    sectionsSet.add(currentSection);

    lines.push({
      lineNumber: idx + 1,
      text: trimmed,
      section: currentSection,
      isBullet,
    });
  });

  const extractedSkills = findSkillsInText(rawText).map((s) => s.canonical);

  return {
    fileName,
    rawText,
    lines,
    extractedSkills,
    sectionsFound: Array.from(sectionsSet),
  };
}

export async function extractTextFromFile(file: File): Promise<string> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    return await file.text();
  }

  if (lowerName.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  if (lowerName.endsWith('.pdf')) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean);
      pages.push(strings.join(' '));
    }
    return pages.join('\n');
  }

  throw new Error('Unsupported file format. Please upload a .pdf, .docx, .txt, or .md file.');
}
