const DB_NAME = "arcanum-vault";
const DB_VERSION = 2;

export interface RawEncryptedEntry {
  id: string;
  iv: string;
  data: string;
  createdAt: number;
  updatedAt: number;        // Unix ms; mirrors createdAt on first write
  deletedAt: number | null; // Unix ms tombstone; null = alive
  version: number;          // Lamport clock; incremented on every local write
  synced: boolean;          // false = dirty, not yet confirmed by the server
}

let _db: IDBDatabase | null = null;

export function openDB(): Promise<IDBDatabase> {
  if (_db) return Promise.resolve(_db);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const oldVersion = event.oldVersion;

      // v1 → create stores (also runs on fresh installs)
      if (oldVersion < 1) {
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("entries")) {
          db.createObjectStore("entries", { keyPath: "id" });
        }
      }

      // v1 → v2: backfill new CRDT fields on existing entries
      if (oldVersion >= 1 && oldVersion < 2) {
        const tx = (event.target as IDBOpenDBRequest).transaction!;
        const store = tx.objectStore("entries");
        const cursorReq = store.openCursor();
        cursorReq.onsuccess = (e) => {
          const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
          if (cursor) {
            const entry = cursor.value as RawEncryptedEntry;
            cursor.update({
              ...entry,
              updatedAt: entry.updatedAt ?? entry.createdAt,
              deletedAt: entry.deletedAt ?? null,
              version: entry.version ?? 0,
              synced: entry.synced ?? false,
            });
            cursor.continue();
          }
        };
      }
    };

    request.onsuccess = (event) => {
      _db = (event.target as IDBOpenDBRequest).result;
      resolve(_db);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

export async function getMeta(key: string): Promise<string | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readonly");
    const store = tx.objectStore("meta");
    const request = store.get(key);
    request.onsuccess = () => {
      const record = request.result as { key: string; value: string } | undefined;
      resolve(record?.value);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function setMeta(key: string, value: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readwrite");
    const store = tx.objectStore("meta");
    const request = store.put({ key, value });
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getAllEntries(): Promise<RawEncryptedEntry[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("entries", "readonly");
    const store = tx.objectStore("entries");
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as RawEncryptedEntry[]);
    request.onerror = () => reject(request.error);
  });
}

export async function getEntry(id: string): Promise<RawEncryptedEntry | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("entries", "readonly");
    const store = tx.objectStore("entries");
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result as RawEncryptedEntry | undefined);
    request.onerror = () => reject(request.error);
  });
}

export async function putEntry(entry: RawEncryptedEntry): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("entries", "readwrite");
    const store = tx.objectStore("entries");
    const request = store.put(entry);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("entries", "readwrite");
    const store = tx.objectStore("entries");
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
