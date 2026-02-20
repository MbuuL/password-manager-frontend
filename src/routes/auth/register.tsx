import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import EyeIcon from "@/assets/EyeIcon";
import LockMark from "@/assets/LockMark";
import LeftPanel from "@/components/auth/LeftPanel";
import { useRegister } from "@/hooks/useAuth";

export const Route = createFileRoute("/auth/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, registerStatus, registerError } = useRegister();

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    register({ username, password, confirmPassword });
  }

  useEffect(() => {
    if (registerStatus === "success") {
      alert("Registration successful! You can now log in.");
    } else if (registerStatus === "error") {
      alert(`Registration failed: ${registerError?.message}`);
    }
  }, [registerStatus, registerError]);

  return (
    <>
      <LeftPanel />
      <main className="auth-form-panel">
        <div className="auth-form-container">
          {/* Mobile-only brand mark */}
          <div className="mobile-brand">
            <LockMark
              className="mobile-brand-logo"
              style={{ color: "var(--accent)" }}
            />
            <span className="mobile-brand-name">Arcanum</span>
          </div>

          <div className="form-accent-rule" />
          <h2 className="form-title">Create your vault.</h2>
          <p className="form-subtitle">A new identity, secured</p>

          <form onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <div className="form-field">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                id="username"
                type="text"
                className="form-input"
                placeholder="choose_a_username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="form-field">
              <label htmlFor="password" className="form-label">
                Master Password
              </label>
              <div className="input-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-field">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  className="form-input"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={
                    showConfirm ? "Hide password" : "Show confirm password"
                  }
                >
                  <EyeIcon open={showConfirm} />
                </button>
              </div>
            </div>

            <button type="submit" className="form-submit">
              Create vault
            </button>
          </form>

          <p className="form-footer">
            Already have a vault? <Link to="/auth/login">Sign in</Link>
          </p>
        </div>
      </main>
    </>
  );
}
