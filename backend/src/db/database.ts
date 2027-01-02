import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { JobApplication } from '../types/career.js';

export function createDatabase(dbPath?: string) {
  const targetPath = dbPath ?? process.env.CAREER_PILOT_DB ?? path.resolve(process.cwd(), 'data', 'career_pilot.db');

  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new DatabaseSync(targetPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      role_title TEXT NOT NULL,
      company TEXT NOT NULL,
      status TEXT NOT NULL,
      fit_score INTEGER NOT NULL,
      applied_date TEXT NOT NULL DEFAULT '',
      job_url TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      prep_checklist_json TEXT NOT NULL,
      interview_questions_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  const rowToApp = (row: Record<string, unknown>): JobApplication => ({
    id: String(row.id),
    roleTitle: String(row.role_title),
    company: String(row.company),
    status: String(row.status) as JobApplication['status'],
    fitScore: Number(row.fit_score),
    appliedDate: String(row.applied_date ?? ''),
    jobUrl: String(row.job_url ?? ''),
    notes: String(row.notes ?? ''),
    prepChecklist: JSON.parse(String(row.prep_checklist_json)),
    interviewQuestions: JSON.parse(String(row.interview_questions_json)),
    updatedAt: String(row.updated_at),
  });

  return {
    listApplications(): JobApplication[] {
      const rows = db
        .prepare('SELECT * FROM applications ORDER BY updated_at DESC')
        .all() as Record<string, unknown>[];
      return rows.map(rowToApp);
    },

    createApplication(app: JobApplication): JobApplication {
      db.prepare(`
        INSERT INTO applications (
          id, role_title, company, status, fit_score,
          applied_date, job_url, notes, prep_checklist_json,
          interview_questions_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        app.id,
        app.roleTitle,
        app.company,
        app.status,
        app.fitScore,
        app.appliedDate,
        app.jobUrl,
        app.notes,
        JSON.stringify(app.prepChecklist),
        JSON.stringify(app.interviewQuestions),
        app.updatedAt
      );
      return app;
    },

    updateApplication(id: string, patch: Partial<JobApplication>): JobApplication | null {
      const existingRow = db
        .prepare('SELECT * FROM applications WHERE id = ?')
        .get(id) as Record<string, unknown> | undefined;
      if (!existingRow) return null;

      const existing = rowToApp(existingRow);
      const updated: JobApplication = {
        ...existing,
        ...patch,
        id: existing.id,
        updatedAt: new Date().toISOString(),
      };

      db.prepare(`
        UPDATE applications SET
          role_title = ?,
          company = ?,
          status = ?,
          fit_score = ?,
          applied_date = ?,
          job_url = ?,
          notes = ?,
          prep_checklist_json = ?,
          interview_questions_json = ?,
          updated_at = ?
        WHERE id = ?
      `).run(
        updated.roleTitle,
        updated.company,
        updated.status,
        updated.fitScore,
        updated.appliedDate,
        updated.jobUrl,
        updated.notes,
        JSON.stringify(updated.prepChecklist),
        JSON.stringify(updated.interviewQuestions),
        updated.updatedAt,
        id
      );

      return updated;
    },

    deleteApplication(id: string): boolean {
      const result = db.prepare('DELETE FROM applications WHERE id = ?').run(id);
      return Number(result.changes) > 0;
    },

    wipeAll(): void {
      db.exec('DELETE FROM applications');
    },
  };
}
