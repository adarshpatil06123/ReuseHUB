"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/lib/auth";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email, password });
      window.location.href = nextParam;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-split">
      <section className="auth-hero auth-hero-login">
        <div className="auth-hero-content">
          <div className="brand-chip">
            <span className="brand-icon">R</span>
            <span>ReuseHub</span>
          </div>
          <h1>
            Circularity for a <span>Greener</span> Planet.
          </h1>
          <p>
            Join over 50,000 students and community members exchanging goods,
            reducing waste, and building a sustainable future.
          </p>
          <div className="auth-stats">
            <div>
              <strong>12k+</strong>
              <span>Items Reused</span>
            </div>
            <div>
              <strong>4.2t</strong>
              <span>CO2 Saved</span>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-panel auth-panel-login">
        <div className="auth-card auth-card-login">
          <h2>Welcome back</h2>
          <p className="auth-subtitle">Sign in and continue your impact journey.</p>

          <div className="auth-social">
            <button className="btn ghost full auth-provider" type="button">
              Google
            </button>
            <button className="btn ghost full auth-provider" type="button">
              Apple
            </button>
          </div>

          <div className="auth-divider auth-divider-login">
            <span>Or continue with</span>
          </div>

          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              Email Address
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error ? <div className="error">{error}</div> : null}
            <button className="btn primary full auth-submit" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="auth-footnote">
            New here? <Link href="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
