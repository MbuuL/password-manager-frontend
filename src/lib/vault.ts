import { encrypt, decrypt, randomBase64, scorePassword } from "./crypto";
import {
  getMeta,
  setMeta,
  getAllEntries,
  getEntry,
  putEntry,
  deleteEntry,
} from "./idb";

interface VaultEntryPayload {
  title: string;
  username: string;
  password: string;
  url: string;
  category: VaultCategory;
  createdAt: number;
}

const COLOR_PALETTE = [
  "#5b8def",
  "#c8a96e",
  "#4caf7d",
  "#e05c5c",
  "#9b7ed4",
  "#4fb8c4",
  "#e07c3a",
  "#7a8090",
];

function djb2Hash(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

function getInitials(title: string): string {
  return title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function formatRelativeTime(ts: number): string {
  const diffMs = Date.now() - ts;
  const diffSecs = Math.floor(diffMs / 1000);
  if (diffSecs < 60) return "just now";
  const diffMins = Math.floor(diffSecs / 60);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths}m ago`;
}

function toVaultEntry(
  id: string,
  payload: VaultEntryPayload,
  updatedAt: number,
): VaultEntry {
  return {
    id,
    title: payload.title,
    username: payload.username,
    password: payload.password,
    url: payload.url,
    category: payload.category,
    strength: scorePassword(payload.password),
    lastModified: formatRelativeTime(updatedAt),
    initials: getInitials(payload.title),
    color: COLOR_PALETTE[djb2Hash(payload.title) % COLOR_PALETTE.length],
  };
}

export async function initVault(): Promise<string> {
  const existing = await getMeta("salt");
  if (existing) return existing;
  const salt = randomBase64(16);
  await setMeta("salt", salt);
  return salt;
}

export async function verifyAndGetCanary(key: CryptoKey): Promise<boolean> {
  const canaryRaw = await getMeta("canary");
  if (!canaryRaw) {
    // First time: create the canary
    const blob = await encrypt(key, "arcanum-ok");
    await setMeta("canary", JSON.stringify(blob));
    return true;
  }

  try {
    const blob = JSON.parse(canaryRaw) as { iv: string; data: string };
    const value = await decrypt<string>(key, blob);
    return value === "arcanum-ok";
  } catch {
    return false;
  }
}

export async function loadEntries(key: CryptoKey): Promise<VaultEntry[]> {
  const raw = await getAllEntries();
  // Exclude tombstoned entries — they are kept in IDB until confirmed synced
  const alive = raw.filter((e) => e.deletedAt === null);
  const entries: VaultEntry[] = [];

  for (const item of alive) {
    try {
      const payload = await decrypt<VaultEntryPayload>(key, {
        iv: item.iv,
        data: item.data,
      });
      entries.push(toVaultEntry(item.id, payload, item.updatedAt));
    } catch {
      // Skip corrupted or unreadable entries
    }
  }

  // Sort newest-modified first
  return entries.sort((a, b) => {
    const ra = alive.find((r) => r.id === a.id)!.updatedAt;
    const rb = alive.find((r) => r.id === b.id)!.updatedAt;
    return rb - ra;
  });
}

export async function addEntry(
  key: CryptoKey,
  payload: Omit<VaultEntryPayload, "createdAt">,
): Promise<VaultEntry> {
  const now = Date.now();
  const fullPayload: VaultEntryPayload = { ...payload, createdAt: now };
  const blob = await encrypt(key, fullPayload);
  const id = crypto.randomUUID();

  await putEntry({
    id,
    iv: blob.iv,
    data: blob.data,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    version: 0,
    synced: false,
  });

  return toVaultEntry(id, fullPayload, now);
}

export async function removeEntry(id: string): Promise<void> {
  const existing = await getEntry(id);
  if (!existing) return;

  const now = Date.now();
  // Soft-delete: set tombstone so the deletion propagates via sync
  await putEntry({
    ...existing,
    deletedAt: now,
    updatedAt: now,
    version: existing.version + 1,
    synced: false,
  });
}

// Hard-delete an entry from IDB — used only after a tombstone has been synced
export async function purgeEntry(id: string): Promise<void> {
  await deleteEntry(id);
}
