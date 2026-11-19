import { useState } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/$/, "");

function LoginForm({ onRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);
    setIsSubmitting(true);

    try {
      let response;
      try {
        response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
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

      if (!response.ok || result.token === "error") {
        throw new Error(result.username || "Login failed. Please try again.");
      }

      if (
        typeof result.token !== "string" ||
        typeof result.username !== "string"
      ) {
        throw new Error("The server returned an unexpected response.");
      }

      sessionStorage.setItem("jwtToken", result.token);
      setNotice({
        type: "success",
        message: `Welcome, ${result.username}. You are signed in.`,
      });
      setPassword("");
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Login failed.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="signup-card" aria-labelledby="login-title">
      <div className="brand-mark" aria-hidden="true">
        <span>J</span>
      </div>
      <p className="eyebrow">JWT DEMO</p>
      <h1 id="login-title">Welcome back</h1>
      <p className="intro">Sign in with your username and password.</p>

      <form className="signup-form" onSubmit={handleSubmit}>
        <label htmlFor="login-username">Username</label>
        <input
          id="login-username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="Your username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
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
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        New here?{" "}
        <button className="text-button" type="button" onClick={onRegister}>
          Create an account
        </button>
      </p>
      <p className="footer-note">Your account details are securely protected.</p>
    </section>
  );
}

export default LoginForm;
