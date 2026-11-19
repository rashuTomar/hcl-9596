import { useState } from "react";
import LoginForm from "./components/LoginForm.jsx";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/$/, "");

function App() {
  const [authMode, setAuthMode] = useState("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    if (password !== confirmPassword) {
      setNotice({ type: "error", message: "Your passwords do not match." });
      return;
    }

    setIsSubmitting(true);

    try {
      let response;
      try {
        response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
      } catch {
        throw new Error("Could not reach the server. Check that the backend is running.");
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The server returned an unreadable response.");
      }

      if (!response.ok || result.type === "error") {
        throw new Error(result.message || "Registration failed. Please try again.");
      }

      if (result.type !== "message" || typeof result.message !== "string") {
        throw new Error("The server returned an unexpected response.");
      }

      setNotice({ type: "success", message: result.message });
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Registration failed.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      {authMode === "login" ? (
        <LoginForm onRegister={() => setAuthMode("register")} />
      ) : (
        <section className="signup-card" aria-labelledby="signup-title">
          <div className="brand-mark" aria-hidden="true">
            <span>J</span>
          </div>
          <p className="eyebrow">JWT DEMO</p>
          <h1 id="signup-title">Create your account</h1>
          <p className="intro">Get started by choosing a username and password.</p>

          <form className="signup-form" onSubmit={handleSubmit}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Choose a username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <label htmlFor="confirm-password">Confirm password</label>
            <input
              id="confirm-password"
              name="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter your password again"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />

            {notice && (
              <p
                className={`notice notice-${notice.type}`}
                role="status"
                aria-live="polite"
              >
                {notice.message}
              </p>
            )}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button
              className="text-button"
              type="button"
              onClick={() => setAuthMode("login")}
            >
              Sign in
            </button>
          </p>
          <p className="footer-note">Your account details are securely protected.</p>
        </section>
      )}
    </main>
  );
}

export default App;
