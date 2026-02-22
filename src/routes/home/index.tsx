import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, type ReactElement } from "react";
import LockMark from "@/assets/LockMark";
import SearchIcon from "@/assets/SearchIcon";
import GridIcon from "@/assets/GridIcon";
import BriefcaseIcon from "@/assets/BriefcaseIcon";
import PersonIcon from "@/assets/PersonIcon";
import ShieldIcon from "@/assets/ShieldIcon";
import BagIcon from "@/assets/BagIcon";
import StarIcon from "@/assets/StarIcon";
import ClipboardIcon from "@/assets/ClipboardIcon";
import KeyIcon from "@/assets/KeyIcon";
import ExternalLinkIcon from "@/assets/ExternalLinkIcon";
import PlusIcon from "@/assets/PlusIcon";
import DownloadIcon from "@/assets/DownloadIcon";
import MasterPasswordModal from "@/components/vault/MasterPasswordModal";
import AddEntryModal from "@/components/vault/AddEntryModal";
import {
  useMasterPassword,
  getSessionKey,
} from "@/hooks/useMasterPassword";
import { useVault } from "@/hooks/useVault";
import { useMe } from "@/hooks/useAuth";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

export const Route = createFileRoute("/home/")({
  component: VaultDashboard,
});

// ─── Category config ──────────────────────────────────────────────────────────

const CATEGORIES: { key: VaultCategory; label: string }[] = [
  { key: "all", label: "All Items" },
  { key: "work", label: "Work" },
  { key: "social", label: "Social" },
  { key: "banking", label: "Banking" },
  { key: "shopping", label: "Shopping" },
  { key: "personal", label: "Personal" },
];

// ─── Helper ───────────────────────────────────────────────────────────────────

function getAvatarTextColor(bgHex: string): string {
  const r = parseInt(bgHex.slice(1, 3), 16);
  const g = parseInt(bgHex.slice(3, 5), 16);
  const b = parseInt(bgHex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "#0b0c10" : "#e8ebf0";
}

// ─── VaultCard ────────────────────────────────────────────────────────────────

function VaultCard({ entry }: { entry: VaultEntry }) {
  const strengthColor = {
    strong: "var(--strength-strong)",
    medium: "var(--strength-medium)",
    weak: "var(--strength-weak)",
  }[entry.strength];

  const copyUsername = () => navigator.clipboard.writeText(entry.username);
  const copyPassword = () => navigator.clipboard.writeText(entry.password);
  const openUrl = () => {
    if (entry.url) window.open(entry.url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="vault-card">
      <div className="vault-card-header">
        <div
          className="vault-card-avatar"
          style={{
            backgroundColor: entry.color,
            color: getAvatarTextColor(entry.color),
          }}
        >
          {entry.initials}
        </div>
        <span className="vault-card-title">{entry.title}</span>
        <div
          className="vault-card-strength"
          style={{ backgroundColor: strengthColor }}
          title={`Password strength: ${entry.strength}`}
        />
      </div>

      <div className="vault-card-body">
        <div className="vault-card-username">{entry.username}</div>
        <div className="vault-card-password-dots">{"● ● ● ● ● ● ● ●"}</div>
      </div>

      <div className="vault-card-footer">
        <span className="vault-card-modified">{entry.lastModified}</span>
        <div className="vault-card-actions">
          <button
            className="vault-card-action-btn"
            title="Copy username"
            onClick={copyUsername}
          >
            <ClipboardIcon />
            User
          </button>
          <span className="vault-card-action-sep">·</span>
          <button
            className="vault-card-action-btn"
            title="Copy password"
            onClick={copyPassword}
          >
            <KeyIcon />
            Pass
          </button>
          <span className="vault-card-action-sep">·</span>
          <button
            className="vault-card-action-btn"
            title="Open URL"
            onClick={openUrl}
            disabled={!entry.url}
            style={{ opacity: entry.url ? 1 : 0.4 }}
          >
            <ExternalLinkIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── VaultSidebar ─────────────────────────────────────────────────────────────

const CATEGORY_ICONS: Record<VaultCategory, () => ReactElement> = {
  all: GridIcon,
  work: BriefcaseIcon,
  social: PersonIcon,
  banking: ShieldIcon,
  shopping: BagIcon,
  personal: StarIcon,
};

function VaultSidebar({
  activeCategory,
  onCategoryChange,
  entries,
  username,
}: {
  activeCategory: VaultCategory;
  onCategoryChange: (cat: VaultCategory) => void;
  entries: VaultEntry[];
  username: string;
}) {
  const countFor = (cat: VaultCategory) =>
    cat === "all"
      ? entries.length
      : entries.filter((e) => e.category === cat).length;

  const avatarInitial = username ? username[0].toUpperCase() : "?";
  const { canInstall, install } = useInstallPrompt();

  return (
    <aside className="vault-sidebar">
      <div className="vault-sidebar-brand">
        <LockMark
          className="vault-sidebar-logo"
          style={{ color: "var(--text-on-panel-muted)" }}
        />
        <span className="vault-sidebar-wordmark">Arcanum</span>
      </div>

      <nav className="vault-sidebar-nav">
        {CATEGORIES.map(({ key, label }) => {
          const Icon = CATEGORY_ICONS[key];
          return (
            <button
              key={key}
              className={`vault-nav-item${activeCategory === key ? " is-active" : ""}`}
              onClick={() => onCategoryChange(key)}
            >
              <span className="vault-nav-icon">
                <Icon />
              </span>
              <span className="vault-nav-label">{label}</span>
              <span className="vault-nav-count">{countFor(key)}</span>
            </button>
          );
        })}
      </nav>

      {canInstall && (
        <button className="vault-install-btn" onClick={install}>
          <DownloadIcon className="vault-install-btn-icon" />
          Install App
        </button>
      )}

      <div className="vault-sidebar-footer">
        <div className="vault-user-avatar">{avatarInitial}</div>
        <div className="vault-user-info">
          <div className="vault-user-name">{username || "—"}</div>
          <div className="vault-user-status">Secured</div>
        </div>
      </div>
    </aside>
  );
}

// ─── VaultTopBar ──────────────────────────────────────────────────────────────

function VaultTopBar({
  query,
  onQueryChange,
  onNewEntry,
}: {
  query: string;
  onQueryChange: (q: string) => void;
  onNewEntry: () => void;
}) {
  return (
    <header className="vault-topbar">
      <div className="vault-search-wrapper">
        <span className="vault-search-icon">
          <SearchIcon />
        </span>
        <input
          className="vault-search-input"
          type="text"
          placeholder="Search vault..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          autoComplete="off"
        />
      </div>
      <button className="vault-add-btn" onClick={onNewEntry}>
        <PlusIcon />
        <span className="vault-add-btn-label">New Entry</span>
      </button>
    </header>
  );
}

// ─── SecurityPanel ────────────────────────────────────────────────────────────

function SecurityPanel({ entries }: { entries: VaultEntry[] }) {
  const weakCount = entries.filter((e) => e.strength === "weak").length;

  return (
    <div className="vault-stats-strip">
      <div className="vault-stat-card">
        <div className="vault-stat-label">Total Entries</div>
        <div className="vault-stat-value">{entries.length}</div>
        <div className="vault-stat-meta">across all categories</div>
      </div>
      <div className="vault-stat-card">
        <div className="vault-stat-label">Weak Passwords</div>
        <div
          className={`vault-stat-value${weakCount > 0 ? " is-warning" : ""}`}
        >
          {weakCount}
        </div>
        <div className="vault-stat-meta">
          {weakCount > 0 ? "action required" : "all strong"}
        </div>
      </div>
      <div className="vault-stat-card">
        <div className="vault-stat-label">Storage</div>
        <div className="vault-stat-value" style={{ fontSize: "1.4rem" }}>
          Local
        </div>
        <div className="vault-stat-meta">encrypted · on device</div>
      </div>
    </div>
  );
}

// ─── CategoryTabs ─────────────────────────────────────────────────────────────

function CategoryTabs({
  active,
  onSelect,
}: {
  active: VaultCategory;
  onSelect: (cat: VaultCategory) => void;
}) {
  return (
    <div className="vault-category-tabs">
      {CATEGORIES.map(({ key, label }) => (
        <button
          key={key}
          className={`vault-tab-btn${active === key ? " is-active" : ""}`}
          onClick={() => onSelect(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ─── VaultGrid ────────────────────────────────────────────────────────────────

function VaultGrid({
  entries,
  isLoading,
}: {
  entries: VaultEntry[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="vault-grid">
        <div className="vault-empty-state">
          <div className="vault-empty-label">Loading vault…</div>
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="vault-grid">
        <div className="vault-empty-state">
          <LockMark
            className="vault-empty-icon"
            style={{ color: "currentColor" }}
          />
          <div className="vault-empty-label">No entries found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="vault-grid">
      {entries.map((entry) => (
        <VaultCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}

// ─── VaultDashboard ───────────────────────────────────────────────────────────

function VaultDashboard() {
  const [activeCategory, setActiveCategory] = useState<VaultCategory>("all");
  const [query, setQuery] = useState("");
  const [showAddEntry, setShowAddEntry] = useState(false);

  const { isLocked, isInitialSetup, error, isSubmitting, unlock, resetTimer } =
    useMasterPassword();

  const sessionKey = isLocked ? null : getSessionKey();

  const { entries, isLoading, addEntry, isAddingEntry } = useVault(
    sessionKey,
    resetTimer,
  );
  const { me } = useMe();

  const filtered = useMemo(
    () =>
      entries.filter((e) => {
        const matchesCategory =
          activeCategory === "all" || e.category === activeCategory;
        const q = query.toLowerCase();
        const matchesQuery =
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.username.toLowerCase().includes(q);
        return matchesCategory && matchesQuery;
      }),
    [entries, activeCategory, query],
  );

  return (
    <div className="vault-layout">
      {isLocked && (
        <MasterPasswordModal
          onUnlock={unlock}
          isInitialSetup={isInitialSetup}
          error={error}
          isSubmitting={isSubmitting}
        />
      )}

      {showAddEntry && !isLocked && (
        <AddEntryModal
          onClose={() => setShowAddEntry(false)}
          onSubmit={async (payload) => {
            await addEntry(payload);
            setShowAddEntry(false);
          }}
          isSubmitting={isAddingEntry}
        />
      )}

      <VaultSidebar
        activeCategory={activeCategory}
        onCategoryChange={(cat) => {
          setActiveCategory(cat);
          setQuery("");
        }}
        entries={entries}
        username={me?.username ?? ""}
      />
      <main className="vault-main">
        <VaultTopBar
          query={query}
          onQueryChange={setQuery}
          onNewEntry={() => setShowAddEntry(true)}
        />
        <div className="vault-content">
          <SecurityPanel entries={entries} />
          <CategoryTabs active={activeCategory} onSelect={setActiveCategory} />
          <VaultGrid entries={filtered} isLoading={isLoading} />
        </div>
      </main>
    </div>
  );
}
