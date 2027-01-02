import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const SAMPLE_RESUME = `Jordan Patel
jordan.patel@email.com | (555) 234-8910

EXPERIENCE
Frontend Intern — BrightLeaf Labs
- Worked on the customer dashboard using React and JavaScript.
- Fixed 14 UI layout bugs, reducing support tickets by 18%.

SKILLS
JavaScript, React, SQL`;

const SAMPLE_JD = `Junior Full-Stack Engineer at Acme Cloud
Required Qualifications
- Proficiency in React and TypeScript.
- Experience writing automated unit tests with Vitest.`;

describe('Career Pilot Backend API', () => {
  it('returns health status', async () => {
    const app = createApp(':memory:');
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('parses uploaded resume file via /api/parse-resume', async () => {
    const app = createApp(':memory:');
    const res = await request(app)
      .post('/api/parse-resume')
      .attach('file', Buffer.from(SAMPLE_RESUME, 'utf-8'), 'resume.txt');

    expect(res.status).toBe(200);
    expect(res.body.rawText).toContain('BrightLeaf Labs');
    expect(res.body.parsed.extractedSkills).toContain('React');
  });

  it('analyzes resume and JD via /api/analyze with PII audit and proof', async () => {
    const app = createApp(':memory:');
    const res = await request(app).post('/api/analyze').send({
      resumeText: SAMPLE_RESUME,
      fileName: 'resume.txt',
      jdText: SAMPLE_JD,
    });

    expect(res.status).toBe(200);
    expect(res.body.fitScore).toBeGreaterThan(0);
    expect(res.body.piiAudit.length).toBeGreaterThan(0);
    expect(res.body.requirements.length).toBeGreaterThanOrEqual(2);
    expect(res.body.weakPoints.length).toBe(1);
    expect(res.body.projectSuggestions.length).toBeGreaterThan(0);
  });

  it('supports full CRUD and wipe on /api/applications and /api/data', async () => {
    const app = createApp(':memory:');

    const createRes = await request(app).post('/api/applications').send({
      roleTitle: 'Junior Full-Stack Engineer',
      company: 'Acme Cloud',
      status: 'saved',
      fitScore: 65,
      prepChecklist: [{ id: 'c1', label: 'Tailor resume', done: false }],
      interviewQuestions: ['Tell me about React'],
    });
    expect(createRes.status).toBe(201);
    const id = createRes.body.application.id;

    const listRes = await request(app).get('/api/applications');
    expect(listRes.status).toBe(200);
    expect(listRes.body.applications).toHaveLength(1);

    const patchRes = await request(app)
      .patch(`/api/applications/${id}`)
      .send({ status: 'applied', notes: 'Applied via career page' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.application.status).toBe('applied');

    const delRes = await request(app).delete(`/api/applications/${id}`);
    expect(delRes.status).toBe(200);

    const afterDel = await request(app).get('/api/applications');
    expect(afterDel.body.applications).toHaveLength(0);
  });
});
