import { useState, useEffect, useRef } from "react";
import LockMark from "@/assets/LockMark";

interface Props {
  onUnlock: (password: string) => Promise<void>;
  isInitialSetup: boolean;
  error: string | null;
  isSubmitting: boolean;
}

export default function MasterPasswordModal({
  onUnlock,
  isInitialSetup,
  error,
  isSubmitting,
}: Props) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (isInitialSetup) {
      if (password.length < 8) {
        setLocalError("Master password must be at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        setLocalError("Passwords do not match.");
        return;
      }
    }

    await onUnlock(password);
  };

  const displayError = localError ?? error;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <LockMark
          className="modal-lock-icon"
          style={{ color: "var(--accent-2)" }}
        />

        <h1 className="modal-title">
          {isInitialSetup ? "Create Master Password" : "Vault Locked"}
        </h1>
        <p className="modal-subtitle">
          {isInitialSetup
            ? "Set a strong master password to encrypt your vault. You will need it every time you open Arcanum."
            : "Your session has expired. Enter your master password to continue."}
        </p>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-field">
            <label className="modal-label" htmlFor="master-password">
              Master Password
            </label>
            <input
              ref={inputRef}
              id="master-password"
              className="modal-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isInitialSetup ? "new-password" : "current-password"}
              disabled={isSubmitting}
              required
            />
          </div>

          {isInitialSetup && (
            <div className="modal-field">
              <label className="modal-label" htmlFor="master-confirm">
                Confirm Password
              </label>
              <input
                id="master-confirm"
                className="modal-input"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                disabled={isSubmitting}
                required
              />
            </div>
          )}

          {displayError && (
            <p className="modal-error">{displayError}</p>
          )}

          <button
            className="modal-submit-btn"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Unlocking…"
              : isInitialSetup
                ? "Create & Unlock"
                : "Unlock Vault"}
          </button>
        </form>
      </div>
    </div>
  );
}
