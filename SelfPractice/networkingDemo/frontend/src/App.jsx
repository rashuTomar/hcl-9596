import { useState } from "react";

export default function App() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setResponse("");
    setError("");
    setIsSending(true);

    try {
      const result = await fetch("/api/pingtest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      if (!result.ok) {
        throw new Error(`Request failed (${result.status})`);
      }

      const data = await result.json();
      setResponse(data.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not reach the backend.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="page">
      <section className="card" aria-labelledby="page-title">
        <div className="eyebrow">NETWORKING DEMO</div>
        <h1 id="page-title">Send a message</h1>
        <p className="intro">
          Enter a message and send it to the Spring Boot backend.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="message">Message</label>
          <input
            id="message"
            name="message"
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Hello from React"
            required
          />
          <button type="submit" disabled={isSending || !message.trim()}>
            {isSending ? "Sending…" : "Send to backend"}
          </button>
        </form>

        {response && (
          <div className="result success" role="status">
            <span className="result-label">Backend response</span>
            <p>{response}</p>
          </div>
        )}
        {error && (
          <div className="result failure" role="alert">
            <span className="result-label">Request error</span>
            <p>{error}</p>
          </div>
        )}
      </section>
    </main>
  );
}
