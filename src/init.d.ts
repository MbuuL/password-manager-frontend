// Global type declarations for the Arcanum frontend.
// All shared types and interfaces belong here — no imports needed at usage sites.

type VaultCategory =
  | "all"
  | "social"
  | "banking"
  | "work"
  | "shopping"
  | "personal";

interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  category: VaultCategory;
  strength: "strong" | "medium" | "weak";
  lastModified: string;
  initials: string;
  color: string;
}

// The beforeinstallprompt event is not yet in the standard lib.dom.d.ts typings.
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Shape exchanged with POST /api/v1/vault/sync — mirrors the server's vaultEntries columns.
// The payload inside encryptedData is end-to-end encrypted; the server never reads it.
interface SyncEntry {
  id: string;
  iv: string;
  encryptedData: string;
  version: number;
  createdAt: number; // Unix ms
  updatedAt: number; // Unix ms
  deletedAt: number | null; // Unix ms tombstone; null = alive
}
