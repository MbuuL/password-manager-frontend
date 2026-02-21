import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactElement } from "react";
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

export const Route = createFileRoute("/home/")({
  component: VaultDashboard,
});

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_VAULT: VaultEntry[] = [
  {
    id: "1",
    title: "GitHub",
    username: "dev@arcanum.io",
    category: "work",
    strength: "strong",
    lastModified: "2d ago",
    initials: "GH",
    color: "#24292e",
  },
  {
    id: "2",
    title: "Linear",
    username: "dev@arcanum.io",
    category: "work",
    strength: "strong",
    lastModified: "5d ago",
    initials: "LN",
    color: "#5e6ad2",
  },
  {
    id: "3",
    title: "Figma",
    username: "design@arcanum.io",
    category: "work",
    strength: "medium",
    lastModified: "1w ago",
    initials: "FG",
    color: "#f24e1e",
  },
  {
    id: "4",
    title: "Twitter / X",
    username: "@arcanum_vault",
    category: "social",
    strength: "strong",
    lastModified: "3d ago",
    initials: "X",
    color: "#101010",
  },
  {
    id: "5",
    title: "Reddit",
    username: "u/arcanum_user",
    category: "social",
    strength: "medium",
    lastModified: "1w ago",
    initials: "RD",
    color: "#ff4500",
  },
  {
    id: "6",
    title: "Discord",
    username: "arcanum#0001",
    category: "social",
    strength: "strong",
    lastModified: "6h ago",
    initials: "DC",
    color: "#5865f2",
  },
  {
    id: "7",
    title: "Chase Bank",
    username: "j.doe@email.com",
    category: "banking",
    strength: "strong",
    lastModified: "2w ago",
    initials: "CB",
    color: "#117ab8",
  },
  {
    id: "8",
    title: "Coinbase",
    username: "j.doe@email.com",
    category: "banking",
    strength: "medium",
    lastModified: "3w ago",
    initials: "CO",
    color: "#0052ff",
  },
  {
    id: "9",
    title: "Amazon",
    username: "j.doe@amazon.com",
    category: "shopping",
    strength: "weak",
    lastModified: "1m ago",
    initials: "AZ",
    color: "#ff9900",
  },
  {
    id: "10",
    title: "Steam",
    username: "steamuser123",
    category: "personal",
    strength: "strong",
    lastModified: "4d ago",
    initials: "ST",
    color: "#1b2838",
  },
  {
    id: "11",
    title: "Notion",
    username: "j.doe@email.com",
    category: "work",
    strength: "strong",
    lastModified: "1d ago",
    initials: "NT",
    color: "#f5f5f5",
  },
  {
    id: "12",
    title: "1Password",
    username: "j.doe@email.com",
    category: "personal",
    strength: "strong",
    lastModified: "1m ago",
    initials: "1P",
    color: "#1a8cff",
  },
];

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
          <button className="vault-card-action-btn" title="Copy username">
            <ClipboardIcon />
            User
          </button>
          <span className="vault-card-action-sep">·</span>
          <button className="vault-card-action-btn" title="Copy password">
            <KeyIcon />
            Pass
          </button>
          <span className="vault-card-action-sep">·</span>
          <button className="vault-card-action-btn" title="Open URL">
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
}: {
  activeCategory: VaultCategory;
  onCategoryChange: (cat: VaultCategory) => void;
}) {
  const countFor = (cat: VaultCategory) =>
    cat === "all"
      ? MOCK_VAULT.length
      : MOCK_VAULT.filter((e) => e.category === cat).length;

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
              {label}
              <span className="vault-nav-count">{countFor(key)}</span>
            </button>
          );
        })}
      </nav>

      <div className="vault-sidebar-footer">
        <div className="vault-user-avatar">JD</div>
        <div className="vault-user-info">
          <div className="vault-user-name">vault@arcanum.io</div>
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
}: {
  query: string;
  onQueryChange: (q: string) => void;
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
      <button className="vault-add-btn">+ New Entry</button>
    </header>
  );
}

// ─── SecurityPanel ────────────────────────────────────────────────────────────

function SecurityPanel() {
  const weakCount = MOCK_VAULT.filter((e) => e.strength === "weak").length;

  return (
    <div className="vault-stats-strip">
      <div className="vault-stat-card">
        <div className="vault-stat-label">Total Entries</div>
        <div className="vault-stat-value">{MOCK_VAULT.length}</div>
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
        <div className="vault-stat-label">Last Synced</div>
        <div className="vault-stat-value" style={{ fontSize: "1.4rem" }}>
          2m
        </div>
        <div className="vault-stat-meta">ago · vault is current</div>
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

function VaultGrid({ entries }: { entries: VaultEntry[] }) {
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

  const filtered = MOCK_VAULT.filter((e) => {
    const matchesCategory =
      activeCategory === "all" || e.category === activeCategory;
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.username.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="vault-layout">
      <VaultSidebar
        activeCategory={activeCategory}
        onCategoryChange={(cat) => {
          setActiveCategory(cat);
          setQuery("");
        }}
      />
      <main className="vault-main">
        <VaultTopBar query={query} onQueryChange={setQuery} />
        <div className="vault-content">
          <SecurityPanel />
          <CategoryTabs active={activeCategory} onSelect={setActiveCategory} />
          <VaultGrid entries={filtered} />
        </div>
      </main>
    </div>
  );
}
