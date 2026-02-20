import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import EyeIcon from "@/assets/EyeIcon";
import LockMark from "@/assets/LockMark";
import LeftPanel from "@/components/auth/LeftPanel";
import { useLogin } from "@/hooks/useAuth";

export const Route = createFileRoute("/auth/login")({
  component: LoginPage,
});

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginData, loginStatus, loginError } = useLogin();

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    login({ username, password, rememberMe });
  }

  useEffect(() => {
    if (loginStatus === "success") {
      localStorage.setItem("token", loginData.token);
      alert("Login successful!");
    }
    if (loginStatus === "error") {
      alert(`Login failed: ${loginError?.message}`);
    }
  }, [loginStatus, loginError]);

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
          <h2 className="form-title">Welcome back.</h2>
          <p className="form-subtitle">Sign in to your vault</p>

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
                placeholder="your_username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="form-field">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="••••••••"
                  autoComplete="current-password"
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

            {/* Remember me */}
            <div className="form-checkbox-row">
              <input
                id="rememberMe"
                type="checkbox"
                className="form-checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="rememberMe" className="form-checkbox-label">
                Keep me signed in for 7 days
              </label>
            </div>

            <button type="submit" className="form-submit">
              Unlock vault
            </button>
          </form>

          <p className="form-footer">
            No account? <Link to="/auth/register">Create one</Link>
          </p>
        </div>
      </main>
    </>
  );
}
