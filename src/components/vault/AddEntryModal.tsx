import { useState, useEffect } from "react";
import EyeIcon from "@/assets/EyeIcon";
import { scorePassword } from "@/lib/crypto";

interface Props {
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    username: string;
    password: string;
    url: string;
    category: VaultCategory;
  }) => Promise<void>;
  isSubmitting: boolean;
}

const CATEGORIES: { key: VaultCategory; label: string }[] = [
  { key: "personal", label: "Personal" },
  { key: "work", label: "Work" },
  { key: "social", label: "Social" },
  { key: "banking", label: "Banking" },
  { key: "shopping", label: "Shopping" },
];

const STRENGTH_LABELS = {
  strong: "Strong",
  medium: "Medium",
  weak: "Weak",
};

export default function AddEntryModal({ onClose, onSubmit, isSubmitting }: Props) {
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<VaultCategory>("personal");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = password ? scorePassword(password) : null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) { setError("Title is required."); return; }
    if (!username.trim()) { setError("Username is required."); return; }
    if (!password) { setError("Password is required."); return; }

    await onSubmit({ title: title.trim(), username: username.trim(), password, url: url.trim(), category });

    setTitle("");
    setUsername("");
    setPassword("");
    setUrl("");
    setCategory("personal");
  };

  return (
    <div
      className="add-entry-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="add-entry-card">
        <div className="add-entry-header">
          <h2 className="add-entry-title">New Entry</h2>
          <button className="add-entry-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="add-entry-form" onSubmit={handleSubmit}>
          <div className="add-entry-field">
            <label className="add-entry-label" htmlFor="entry-title">
              Title
            </label>
            <input
              id="entry-title"
              className="add-entry-input"
              type="text"
              placeholder="e.g. GitHub"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              disabled={isSubmitting}
            />
          </div>

          <div className="add-entry-field">
            <label className="add-entry-label" htmlFor="entry-username">
              Username / Email
            </label>
            <input
              id="entry-username"
              className="add-entry-input"
              type="text"
              placeholder="you@example.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              disabled={isSubmitting}
            />
          </div>

          <div className="add-entry-field">
            <label className="add-entry-label" htmlFor="entry-password">
              Password
            </label>
            <div className="add-entry-password-wrapper">
              <input
                id="entry-password"
                className="add-entry-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="add-entry-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>

            {strength && (
              <div className="strength-bar-wrapper">
                <div className="strength-bar">
                  <div
                    className={`strength-bar-segment${strength === "weak" || strength === "medium" || strength === "strong" ? " strength-bar-segment--filled strength-bar-segment--" + strength : ""}`}
                  />
                  <div
                    className={`strength-bar-segment${strength === "medium" || strength === "strong" ? " strength-bar-segment--filled strength-bar-segment--" + strength : ""}`}
                  />
                  <div
                    className={`strength-bar-segment${strength === "strong" ? " strength-bar-segment--filled strength-bar-segment--" + strength : ""}`}
                  />
                </div>
                <span className={`strength-label strength-label--${strength}`}>
                  {STRENGTH_LABELS[strength]}
                </span>
              </div>
            )}
          </div>

          <div className="add-entry-field">
            <label className="add-entry-label" htmlFor="entry-url">
              URL <span className="add-entry-optional">(optional)</span>
            </label>
            <input
              id="entry-url"
              className="add-entry-input"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="add-entry-field">
            <label className="add-entry-label" htmlFor="entry-category">
              Category
            </label>
            <select
              id="entry-category"
              className="add-entry-input add-entry-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as VaultCategory)}
              disabled={isSubmitting}
            >
              {CATEGORIES.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="modal-error">{error}</p>}

          <div className="add-entry-actions">
            <button
              type="button"
              className="add-entry-cancel-btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="add-entry-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving…" : "Save Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
