# Arcanum — Frontend

React 19 single-page application for the Arcanum password manager. All credentials are encrypted client-side with AES-GCM-256 before being stored locally (IndexedDB) or synced to the backend — the server never receives plaintext data.

## Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build tool | Vite + `@vitejs/plugin-react-swc` |
| Routing | TanStack Router (file-based) |
| Server state | TanStack Query (React Query) |
| Styling | Tailwind CSS v4 |
| Encryption | Web Crypto API (PBKDF2 + AES-GCM-256) |
| Local storage | IndexedDB (`arcanum-vault`) |

## Project Structure

```
src/
├── main.tsx                   # React entry point; Router + QueryClient setup
├── routes/                    # TanStack Router file-based routes
│   ├── __root.tsx             # Root layout; 404 redirect logic
│   ├── auth/
│   │   ├── route.tsx          # Auth layout wrapper
│   │   ├── login.tsx          # Login page
│   │   └── register.tsx       # Registration page
│   └── home/
│       └── index.tsx          # Vault dashboard
├── components/
│   ├── auth/
│   │   └── LeftPanel.tsx      # Branded sidebar for auth pages
│   └── vault/
│       ├── MasterPasswordModal.tsx  # Unlock / first-use modal (non-dismissable)
│       └── AddEntryModal.tsx        # New entry form modal
├── hooks/
│   ├── useAuth.ts             # useLogin, useRegister, useMe
│   ├── useMasterPassword.ts   # In-memory CryptoKey session; 15-min auto-lock
│   ├── useVault.ts            # CRUD over IndexedDB vault entries
│   ├── useSync.ts             # Backend sync (POST /vault/sync)
│   └── useInstallPrompt.ts    # PWA install prompt handling
├── lib/
│   ├── crypto.ts              # deriveKey, encrypt, decrypt, scorePassword
│   ├── idb.ts                 # Typed IndexedDB wrapper (arcanum-vault)
│   └── vault.ts               # High-level vault API; derives display fields
├── assets/                    # SVG icon components (default-export .tsx)
└── init.d.ts                  # Ambient type declarations (VaultEntry, VaultCategory)
```

## Security Model

Arcanum uses a **zero-knowledge** design: the backend stores only encrypted blobs.

1. **Key derivation** — on first use the user sets a master password. A random 16-byte salt is generated and stored in IndexedDB `meta`. The password is stretched via PBKDF2 (310 000 iterations, SHA-256) into an AES-GCM-256 `CryptoKey` using the Web Crypto API. The key is held in memory only and is never persisted or transmitted.

2. **Password verification** — a canary blob (`"arcanum-ok"`) is encrypted with the derived key and stored in IndexedDB on first unlock. Subsequent unlocks decrypt the canary; a decryption failure means the wrong password was entered.

3. **Entry encryption** — each vault entry is serialised as JSON, encrypted with a fresh 96-bit IV, and stored as `{ iv, encryptedData }` in IndexedDB. The same encrypted form is sent to the backend during sync.

4. **Session lock** — `useMasterPassword` sets a 15-minute inactivity timeout. On expiry the key is discarded from memory and `MasterPasswordModal` is re-shown for re-authentication.

## Data Flow

```
Vault (local)
  route → useMasterPassword (unlock → CryptoKey) → useVault(key)
        → lib/vault.ts → lib/idb.ts + lib/crypto.ts (AES-GCM) → VaultEntry[]

Backend sync
  useSync → POST /api/v1/vault/sync → LWW merge → updated entries back
          → useVault reconciles local IndexedDB

Auth
  route → useLogin / useRegister → fetch /api/v1/auth/* → JWT → localStorage
```

## Setup

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9
- Backend running (see `backend/README.md`)

### Environment Variables

Create a `.env` file in `frontend/` (or configure via the root `.env`):

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_BACKEND_URL` | `http://localhost:3002` | URL of the backend API |

### Install & Run

```bash
pnpm install
pnpm dev       # Vite dev server with HMR on http://localhost:5173
```

### Build for Production

```bash
pnpm build     # TypeScript check + Vite bundle → dist/
pnpm lint      # ESLint check
```

The `dist/` directory is a static SPA — serve it from any web server or CDN. The Docker image uses nginx.

## Key Hooks

### `useMasterPassword`

Manages the in-memory `CryptoKey` session.

```ts
const { key, unlock, lock, resetTimer } = useMasterPassword();
```

- `unlock(password)` — derives the key, verifies the canary, starts the 15-min timer
- `lock()` — discards the key immediately
- `resetTimer()` — resets the inactivity timeout on user activity
- `getSessionKey()` — exported singleton accessor used internally by `useVault`

### `useVault`

React Query-backed CRUD over the local IndexedDB vault.

```ts
const { entries, addEntry, removeEntry, isLoading } = useVault(key, resetTimer);
```

Requires a non-null `CryptoKey`. All reads decrypt entries; all writes encrypt before persisting.

### `useSync`

Pushes local changes to the backend and reconciles the response.

```ts
const { sync, isSyncing } = useSync(key);
```

Calls `POST /api/v1/vault/sync` with all local entries (including tombstones) and the timestamp of the last successful sync. Server entries that are newer than the last sync are merged into IndexedDB using LWW semantics.

## Vault Entry Shape

Plaintext payload (what gets encrypted per entry):

```ts
interface VaultEntry {
  id: string;            // UUID v4; assigned by the client
  title: string;
  username: string;
  password: string;
  url: string;
  category: VaultCategory;
  strength: "weak" | "medium" | "strong";   // derived from password at load time
  lastModified: number;  // Unix ms
  initials: string;      // derived from title
  color: string;         // deterministic hsl derived from title
}

type VaultCategory =
  | "all" | "social" | "work" | "finance" | "shopping" | "other";
```

## Docker

A `docker-compose.yml` is provided at the repo root:

```bash
# From the repo root
cp .env.example .env   # fill in values
docker compose up --build
```

To build just the frontend image:

```bash
docker build \
  --build-arg VITE_BACKEND_URL=https://api.example.com \
  -t arcanum-frontend ./frontend
```
