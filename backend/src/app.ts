import cors from 'cors';
import express from 'express';
import multer from 'multer';
import { createDatabase } from './db/database.js';
import { runAnalysisWithOptionalAI } from './engine/optionalAiEnhancer.js';
import { extractTextFromBuffer, parseResumeText } from './engine/resumeParser.js';
import type { JobApplication, PrivacyAISettings } from './types/career.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

export function createApp(dbPath?: string) {
  const app = express();
  const db = createDatabase(dbPath);

  app.use(cors());
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'career-pilot-backend',
      privacy: 'local-sqlite-only',
    });
  });

  app.post('/api/parse-resume', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No resume file uploaded.' });
        return;
      }

      const rawText = await extractTextFromBuffer(req.file.buffer, req.file.originalname);
      if (!rawText.trim()) {
        res.status(422).json({ error: 'Could not extract readable text from file.' });
        return;
      }

      const parsed = parseResumeText(rawText, req.file.originalname);
      res.json({ rawText, parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to parse resume file.';
      res.status(400).json({ error: message });
    }
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const { resumeText, fileName, jdText, aiSettings } = req.body as {
        resumeText?: string;
        fileName?: string;
        jdText?: string;
        aiSettings?: PrivacyAISettings;
      };

      if (!resumeText?.trim() || !jdText?.trim()) {
        res.status(400).json({ error: 'Both resumeText and jdText are required.' });
        return;
      }

      const parsed = parseResumeText(resumeText, fileName || 'pasted-resume.txt');
      const analysis = await runAnalysisWithOptionalAI(parsed, jdText, aiSettings);
      res.json(analysis);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Analysis failed.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/applications', (_req, res) => {
    res.json({ applications: db.listApplications() });
  });

  app.post('/api/applications', (req, res) => {
    const body = req.body as Partial<JobApplication>;
    if (!body.roleTitle || !body.company) {
      res.status(400).json({ error: 'roleTitle and company are required.' });
      return;
    }

    const appRecord: JobApplication = {
      id: body.id || `app-${Date.now()}`,
      roleTitle: body.roleTitle,
      company: body.company,
      status: body.status || 'saved',
      fitScore: typeof body.fitScore === 'number' ? body.fitScore : 0,
      appliedDate: body.appliedDate || '',
      jobUrl: body.jobUrl || '',
      notes: body.notes || '',
      prepChecklist: Array.isArray(body.prepChecklist) ? body.prepChecklist : [],
      interviewQuestions: Array.isArray(body.interviewQuestions) ? body.interviewQuestions : [],
      updatedAt: new Date().toISOString(),
    };

    const created = db.createApplication(appRecord);
    res.status(201).json({ application: created });
  });

  app.patch('/api/applications/:id', (req, res) => {
    const updated = db.updateApplication(req.params.id, req.body as Partial<JobApplication>);
    if (!updated) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ application: updated });
  });

  app.delete('/api/applications/:id', (req, res) => {
    const deleted = db.deleteApplication(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  app.delete('/api/data', (_req, res) => {
    db.wipeAll();
    res.json({ wiped: true });
  });

  return app;
}
