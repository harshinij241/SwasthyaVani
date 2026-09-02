// SwasthyaVani — SQLite Database Layer
// Offline-first storage using expo-sqlite

import * as SQLite from 'expo-sqlite';
import { PatientState, ConversationMessage } from '../brain/patientState';
import { TriageResult } from '../triage/triageEngine';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('swasthyavani.db');
    await runMigrations(db);
  }
  return db;
}

// ============================================================
// MIGRATIONS
// ============================================================
async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY
    );

    CREATE TABLE IF NOT EXISTS consultations (
      id TEXT PRIMARY KEY,
      language TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      chief_complaint TEXT NOT NULL DEFAULT '',
      original_statement TEXT DEFAULT '',
      english_summary TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'collecting',
      triage_level TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      sync_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS symptoms (
      id TEXT PRIMARY KEY,
      consultation_id TEXT NOT NULL,
      name TEXT NOT NULL,
      severity TEXT,
      duration TEXT,
      confirmed INTEGER DEFAULT 1,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id)
    );

    CREATE TABLE IF NOT EXISTS conversation_messages (
      id TEXT PRIMARY KEY,
      consultation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      text TEXT NOT NULL,
      language TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      original_transcript TEXT,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id)
    );

    CREATE TABLE IF NOT EXISTS triage_results (
      id TEXT PRIMARY KEY,
      consultation_id TEXT NOT NULL UNIQUE,
      level TEXT NOT NULL,
      title TEXT NOT NULL,
      recommendation TEXT NOT NULL,
      reasons TEXT NOT NULL,
      triggered_rules TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id)
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      consultation_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      retry_count INTEGER DEFAULT 0,
      last_attempt TEXT,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id)
    );
  `);
}

// ============================================================
// CONSULTATION REPOSITORY
// ============================================================
export async function saveConsultation(state: PatientState): Promise<void> {
  const database = await getDatabase();

  await database.runAsync(
    `INSERT OR REPLACE INTO consultations 
     (id, language, age, gender, chief_complaint, original_statement, english_summary, status, triage_level, created_at, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      state.consultationId,
      state.language,
      state.age ?? null,
      state.gender ?? null,
      state.chiefComplaint,
      state.originalStatement,
      state.englishSummary,
      state.status,
      state.triageLevel ?? null,
      state.createdAt,
      state.updatedAt,
      'pending',
    ]
  );
}

export async function updateConsultationStatus(
  consultationId: string,
  status: string,
  triageLevel?: string
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE consultations SET status = ?, triage_level = ?, updated_at = ? WHERE id = ?`,
    [status, triageLevel ?? null, new Date().toISOString(), consultationId]
  );
}

export async function getAllConsultations(): Promise<ConsultationRecord[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<ConsultationRecord>(
    `SELECT * FROM consultations ORDER BY created_at DESC`
  );
  return rows;
}

export async function getConsultationById(
  id: string
): Promise<ConsultationRecord | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<ConsultationRecord>(
    `SELECT * FROM consultations WHERE id = ?`,
    [id]
  );
  return row ?? null;
}

// ============================================================
// SYMPTOMS REPOSITORY
// ============================================================
export async function saveSymptoms(
  consultationId: string,
  symptoms: PatientState['symptoms']
): Promise<void> {
  const database = await getDatabase();

  // Delete existing and re-insert
  await database.runAsync(
    `DELETE FROM symptoms WHERE consultation_id = ?`,
    [consultationId]
  );

  for (const symptom of symptoms) {
    const id = `${consultationId}_${symptom.name}_${Date.now()}`;
    await database.runAsync(
      `INSERT INTO symptoms (id, consultation_id, name, severity, duration, confirmed)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        consultationId,
        symptom.name,
        symptom.severity ?? null,
        symptom.duration ?? null,
        symptom.confirmed ? 1 : 0,
      ]
    );
  }
}

// ============================================================
// MESSAGES REPOSITORY
// ============================================================
export async function saveMessage(
  consultationId: string,
  message: ConversationMessage
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR IGNORE INTO conversation_messages 
     (id, consultation_id, role, text, language, timestamp, original_transcript)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      message.id,
      consultationId,
      message.role,
      message.text,
      message.language,
      message.timestamp,
      message.originalTranscript ?? null,
    ]
  );
}

export async function getMessages(
  consultationId: string
): Promise<MessageRecord[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<MessageRecord>(
    `SELECT * FROM conversation_messages WHERE consultation_id = ? ORDER BY timestamp ASC`,
    [consultationId]
  );
  return rows;
}

// ============================================================
// TRIAGE REPOSITORY
// ============================================================
export async function saveTriageResult(
  consultationId: string,
  triage: TriageResult
): Promise<void> {
  const database = await getDatabase();
  const id = `${consultationId}_triage`;
  await database.runAsync(
    `INSERT OR REPLACE INTO triage_results 
     (id, consultation_id, level, title, recommendation, reasons, triggered_rules, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      consultationId,
      triage.level,
      triage.title,
      triage.recommendation,
      JSON.stringify(triage.reasons),
      JSON.stringify(triage.triggeredRules),
      new Date().toISOString(),
    ]
  );
}

export async function getTriageResult(
  consultationId: string
): Promise<TriageRecord | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<TriageRecord>(
    `SELECT * FROM triage_results WHERE consultation_id = ?`,
    [consultationId]
  );
  return row ?? null;
}

// ============================================================
// Full consultation save (all at once)
// ============================================================
export async function saveFullConsultation(
  state: PatientState,
  triageResult?: TriageResult
): Promise<void> {
  await saveConsultation(state);
  await saveSymptoms(state.consultationId, state.symptoms);

  // Save all conversation messages
  for (const msg of state.conversation) {
    await saveMessage(state.consultationId, msg);
  }

  if (triageResult) {
    await saveTriageResult(state.consultationId, triageResult);
    await updateConsultationStatus(
      state.consultationId,
      'completed',
      triageResult.level
    );
  }
}

// ============================================================
// Type definitions for DB records
// ============================================================
export interface ConsultationRecord {
  id: string;
  language: string;
  age: number | null;
  gender: string | null;
  chief_complaint: string;
  original_statement: string;
  english_summary: string;
  status: string;
  triage_level: string | null;
  created_at: string;
  updated_at: string;
  sync_status: string;
}

export interface MessageRecord {
  id: string;
  consultation_id: string;
  role: string;
  text: string;
  language: string;
  timestamp: string;
  original_transcript: string | null;
}

export interface TriageRecord {
  id: string;
  consultation_id: string;
  level: string;
  title: string;
  recommendation: string;
  reasons: string; // JSON string
  triggered_rules: string; // JSON string
  timestamp: string;
}
