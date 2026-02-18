import LockMark from "../../assets/LockMark";

export default function LeftPanel() {
  return (
    <aside className="auth-panel">
      <div className="panel-header">
        <LockMark
          className="panel-logo-mark"
          style={{ color: "var(--text-on-panel-muted)" }}
        />
        <span className="panel-logo-text">Arcanum</span>
      </div>

      <div className="panel-body">
        <h1 className="panel-display">
          Your
          <br />
          keys.
          <br />
          Your <em>vault.</em>
        </h1>
        <p className="panel-tagline">Password Manager</p>
        <div className="panel-divider" />
        <ul className="panel-features">
          <li>One master password, everything secured</li>
          <li>Passwords never leave your device unencrypted</li>
          <li>Open source &amp; auditable</li>
          <li>No telemetry</li>
        </ul>
      </div>
      <LockMark
        className="panel-lock-decoration"
        style={{ color: "var(--text-on-panel)" }}
      />
    </aside>
  );
}
