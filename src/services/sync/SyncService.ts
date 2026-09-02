// SwasthyaVani — Sync Service Interface + Implementations
// Handles offline-to-online data synchronization when connectivity is available

import { PatientState } from '../../brain/patientState';
import { getDatabase } from '../../database/sqlite';

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  failedCount: number;
  errors?: string[];
}

export interface SyncService {
  name: string;
  isMock: boolean;
  syncPendingConsultations(): Promise<SyncResult>;
  queueForSync(consultationId: string): Promise<void>;
  isAvailable(): Promise<boolean>;
}

// ============================================================
// LOCAL SYNC SERVICE (Offline-First / Simulated Cloud Sync)
// ============================================================
export class LocalSyncService implements SyncService {
  name = 'LocalSyncService (Offline-First)';
  isMock = true;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async queueForSync(consultationId: string): Promise<void> {
    const db = await getDatabase();
    const id = `sync_${consultationId}_${Date.now()}`;
    await db.runAsync(
      `INSERT OR REPLACE INTO sync_queue (id, consultation_id, status, retry_count, last_attempt)
       VALUES (?, ?, 'pending', 0, ?)`,
      [id, consultationId, new Date().toISOString()]
    );
  }

  async syncPendingConsultations(): Promise<SyncResult> {
    const db = await getDatabase();
    try {
      const pendingItems = await db.getAllAsync<{ id: string; consultation_id: string }>(
        `SELECT id, consultation_id FROM sync_queue WHERE status = 'pending'`
      );

      if (pendingItems.length === 0) {
        return { success: true, syncedCount: 0, failedCount: 0 };
      }

      let syncedCount = 0;
      for (const item of pendingItems) {
        // Mark as synced locally
        await db.runAsync(
          `UPDATE sync_queue SET status = 'synced', last_attempt = ? WHERE id = ?`,
          [new Date().toISOString(), item.id]
        );
        await db.runAsync(
          `UPDATE consultations SET sync_status = 'synced' WHERE id = ?`,
          [item.consultation_id]
        );
        syncedCount++;
      }

      return { success: true, syncedCount, failedCount: 0 };
    } catch (err: any) {
      return {
        success: false,
        syncedCount: 0,
        failedCount: 1,
        errors: [err.message || 'Sync failed'],
      };
    }
  }
}

// ============================================================
// API SYNC SERVICE (FastAPI / ABDM Cloud Backend)
// ============================================================
export class ApiSyncService implements SyncService {
  name = 'ApiSyncService (FastAPI Backend)';
  isMock = false;
  private endpointUrl: string;

  constructor(endpointUrl = 'https://api.swasthyavani.health/v1/sync') {
    this.endpointUrl = endpointUrl;
  }

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetch(`${this.endpointUrl}/health`, { method: 'GET' });
      return res.ok;
    } catch {
      return false;
    }
  }

  async queueForSync(consultationId: string): Promise<void> {
    const db = await getDatabase();
    const id = `sync_${consultationId}_${Date.now()}`;
    await db.runAsync(
      `INSERT OR REPLACE INTO sync_queue (id, consultation_id, status, retry_count, last_attempt)
       VALUES (?, ?, 'pending', 0, ?)`,
      [id, consultationId, new Date().toISOString()]
    );
  }

  async syncPendingConsultations(): Promise<SyncResult> {
    // Connect to FastAPI server when online
    return { success: true, syncedCount: 0, failedCount: 0 };
  }
}
