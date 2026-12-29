import React, { useState } from "react";
import "./admin.css";

const API_URL = process.env.REACT_APP_API_URL;
const SAVED_USER = "admin_username";

const Ico = ({ d }) => (
  <svg className="al-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
       strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const USER = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6";
const LOCK = "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4";
const EYE = "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6";
const EYE_OFF = `${EYE}M4 4l16 16`;

export default function AdminLogin() {
  const [username, setUsername] = useState(() => localStorage.getItem(SAVED_USER) || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(() => Boolean(localStorage.getItem(SAVED_USER)));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      // "Remember me" saves only the username, never the password or token.
      if (remember) localStorage.setItem(SAVED_USER, username);
      else localStorage.removeItem(SAVED_USER);

      sessionStorage.setItem("admin_token", data.access_token);
      window.location.href = "/admin/dashboard";
    } catch (err) {
      setError(err.message || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="al-page">
      <div className="al-art" aria-hidden="true" />

      <div className="al-side">
        <form className="al-card" onSubmit={handleLogin}>
          <div className="al-brand">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="25" r="17" fill="none" stroke="#eeb64b" strokeWidth="6" />
              <circle cx="24" cy="25" r="21" fill="none" stroke="#eeb64b" strokeWidth="4" strokeDasharray="7 9.5" />
              <path d="M24 3c6 10 11 16 11 23a11 11 0 0 1-22 0c0-7 5-13 11-23z" fill="#eeb64b" stroke="#1e2330" strokeWidth="3" />
            </svg>
            <span>SAMARVEER<br />AUTO &amp; LUBES</span>
          </div>

          <h1>Admin Portal</h1>
          <p className="al-sub">Sign in to manage your website &amp; inventory.</p>

          <label className="al-label" htmlFor="username"><Ico d={USER} /> Username</label>
          <div className="al-field">
            <input id="username" value={username} onChange={(e) => setUsername(e.target.value)}
                   placeholder="Enter your username" autoComplete="username" required />
          </div>

          <label className="al-label" htmlFor="password"><Ico d={LOCK} /> Password</label>
          <div className="al-field">
            <input id="password" type={showPassword ? "text" : "password"} value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   placeholder="Enter your password" autoComplete="current-password" required />
            <button type="button" className="al-eye" onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}>
              <Ico d={showPassword ? EYE : EYE_OFF} />
            </button>
          </div>

          <button type="button" className="al-link" onClick={() => setHelp(true)}>
            Forgot Password?
          </button>

          <label className="al-remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>

          {help && <p className="al-note" role="status">Please contact your system administrator to reset your password.</p>}
          {error && <p className="al-note is-error" role="alert">{error}</p>}

          <button type="submit" className="al-submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="al-foot">Secure admin access | © Samarveer Auto &amp; Lubes</p>
        </form>
      </div>
    </main>
  );
}