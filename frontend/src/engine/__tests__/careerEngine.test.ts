import { describe, expect, it } from 'vitest';
import { SAMPLE_JD, SAMPLE_RESUME } from '../../data/sampleData';
import { runLocalAnalysis } from '../analyzePipeline';
import { matchRequirements } from '../jdAnalyzer';
import { redactPII } from '../piiRedactor';
import { suggestProjectsForGaps } from '../projectSuggester';
import { parseResumeText } from '../resumeParser';
import { analyzeWeakPoints, verifyFactPreservation } from '../resumeRewriter';

describe('Career Pilot Core Engine', () => {
  it('redacts personal PII (name, email, phone, URL, address)', () => {
    const result = redactPII(SAMPLE_RESUME);
    expect(result.redactedText).not.toContain('jordan.patel@email.com');
    expect(result.redactedText).not.toContain('555');
    expect(result.redactedText).not.toContain('github.com/jordanpatel-dev');
    expect(result.redactedText).not.toContain('420 Oak Avenue');
    expect(result.redactedText).not.toContain('Jordan Patel');
    expect(result.totalRedacted).toBeGreaterThanOrEqual(4);
  });

  it('marks requirements as met, partial, or missing with exact verbatim resume proof', () => {
    const resume = parseResumeText(SAMPLE_RESUME);
    const matches = matchRequirements(SAMPLE_JD, resume);

    expect(matches.length).toBeGreaterThan(0);

    // React + TypeScript requirement: React is in experience, TypeScript is missing -> partial
    const reactTsReq = matches.find((m) => m.requirementText.includes('TypeScript'));
    expect(reactTsReq?.status).toBe('partial');
    expect(reactTsReq?.proofLine).toBeTruthy();
    expect(SAMPLE_RESUME).toContain(reactTsReq!.proofLine!);

    // Automated unit tests: completely missing from SAMPLE_RESUME -> missing with null proofLine
    const testingReq = matches.find((m) => m.requirementText.includes('automated unit tests'));
    expect(testingReq?.status).toBe('missing');
    expect(testingReq?.proofLine).toBeNull();

    // REST APIs with Node.js: present in experience -> met
    const apiReq = matches.find((m) => m.requirementText.includes('REST APIs'));
    expect(apiReq?.status).toBe('met');
    expect(apiReq?.proofLine).toBeTruthy();
    expect(SAMPLE_RESUME).toContain(apiReq!.proofLine!);
  });

  it('rewrites weak resume bullets without inventing skills or metrics', () => {
    const resume = parseResumeText(SAMPLE_RESUME);
    const weakPoints = analyzeWeakPoints(resume);

    expect(weakPoints.length).toBeGreaterThan(0);

    for (const wp of weakPoints) {
      expect(verifyFactPreservation(wp.originalLine, wp.rewrittenLine)).toBe(true);
    }

    // The strong bullet with "14 UI layout bugs... 18%" should NOT be flagged
    const strongBulletFlagged = weakPoints.some((wp) => wp.originalLine.includes('18%'));
    expect(strongBulletFlagged).toBe(false);
  });

  it('suggests targeted mini-projects for missing skills', () => {
    const resume = parseResumeText(SAMPLE_RESUME);
    const matches = matchRequirements(SAMPLE_JD, resume);
    const projects = suggestProjectsForGaps(matches);

    expect(projects.length).toBeGreaterThan(0);
    const skillsTargeted = projects.map((p) => p.skill);
    expect(skillsTargeted).toContain('Automated Testing');
  });

  it('runs the full local private analysis pipeline cleanly', () => {
    const resume = parseResumeText(SAMPLE_RESUME, 'sample-resume.txt');
    const result = runLocalAnalysis(resume, SAMPLE_JD);

    expect(result.mode).toBe('local-private');
    expect(result.fitScore).toBeGreaterThan(0);
    expect(result.fitScore).toBeLessThanOrEqual(100);
    expect(result.roleExplanation.dayToDay.length).toBeGreaterThan(0);
    expect(result.roleExplanation.keySkillsExplained.length).toBeGreaterThan(0);
    expect(result.piiAudit.length).toBeGreaterThan(0);
  });
});
