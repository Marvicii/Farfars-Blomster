/**
 * Login Page
 *
 * Staff authentication page where users enter credentials to log in.
 * Handles form submission, error display, and session management.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { API_BASE_URL } from "../services/api";
import {
  interactable,
  text,
  decorationColors,
  backgroundColors,
  errorColors,
} from "../assets/styles/variables";

export default function LoginPage() {
  const router = useRouter();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);

  // Check if already logged in on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        setUser(JSON.parse(cached));
      }
    } catch (err) {
      console.warn("Ignoring invalid authUser cache", err);
    }
  }, []);

  /**
   * handleSubmit - Send login credentials to backend
   * On success: saves user to session storage and redirects to dashboard
   */
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      // Send login request to backend
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Include cookies for token storage
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json().catch(() => ({}));

      // Check if login failed
      if (!res.ok) {
        throw new Error(body.error || "Login failed");
      }

      // Save user to session storage and redirect
      const loggedUser = body.user || null;
      if (typeof window !== "undefined") {
        sessionStorage.setItem("authUser", JSON.stringify(loggedUser));
      }
      setUser(loggedUser);
      setMessage("Login successful");
      setPassword("");
      // Redirect to dashboard after successful login
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setError("");
    setMessage("");
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      // ignore
    }
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("authUser");
    }
    setUser(null);
    setPassword("");
    setMessage("Logged out");
  }

  return (
    <>
      <section id='login-page'>
        <h1>Farfars Blomster</h1>
        {message && (
          <p
            className='popupMsg'
            style={{ backgroundColor: decorationColors.DarkDecoration }}
          >
            {message}
          </p>
        )}
        {error && (
          <p
            className='popupMsg'
            style={{ backgroundColor: errorColors.errorBackground }}
          >
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} id='login-form'>
          <label>
            Email
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete='email'
            />
          </label>
          <label>
            Kodeord
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete='current-password'
            />
          </label>
          <button type='submit' disabled={loading}>
            {loading ? "Logger ind..." : "Log ind"}
          </button>
        </form>
        <svg
          id='login_decoration'
          width='1440'
          height='377'
          viewBox='0 0 1440 377'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path
            d='M-31.0558 221.502C782.5 427 681.094 -20.8725 1459.5 118.5'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M-54.94 234.708C570 619 1244.5 59.5 1454.5 295.001'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M-74.5 187C729.5 219.5 568.5 -175.5 1459.5 -39'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
        </svg>
      </section>
      <style jsx>{`
        #login-page {
          height: 100%;
          display: flex;
          min-height: 73vh;
          flex-direction: column;
          gap: 2rem;
          align-items: center;
          justify-content: center;
          padding: 10rem 2rem 2rem 2rem;
          background: ${backgroundColors.LightBackground};
          margin: 0;
          width: 100%;
          overflow: hidden;
          position: relative;
        }
        h1 {
          margin: 0 0 12px;
          z-index: 1;
          font-size: 1.6rem;
          font-weight: 600;
          color: #111827;
        }
        #login-form {
          z-index: 1;
          display: flex;
          flex-direction: column;
          width: 50%;
          max-width: 20rem;
          gap: 1rem;
        }
        label {
          display: grid;
          gap: 0.4rem;
          color: ${text.textColors};
        }
        input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 8px;
          border: 2px solid ${interactable.btn_main};
          font-size: 1rem;
          transition: 0.25s ease;
        }
        input:focus {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
          outline: none;
          transform: scale(1.02);
        }
        button {
          display: inline-block;
          padding: 0.6rem 1.5rem;
          margin: 1rem auto;
          border-radius: 5rem;
          background: ${interactable.btn_main};
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
          color: ${text.textColors};
          outline: none;
          border: none;
          cursor: pointer;
        }
        button:disabled {
          background: ${decorationColors.LightSecDecoration};
          font-style: italic;
          cursor: not-allowed;
        }
        button:hover:not(:disabled) {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
        }
        #login_decoration {
          width: 100%;
          min-width: 1440px;
          height: auto;
          position: absolute;
          z-index: 0;
          left: 0;
          top: 0;
        }

        .popupMsg {
          animation: fadeIn 0.25s ease-in-out;
          overflow: hidden;
          border-radius: 0.5rem;
          padding: 0.5rem 1rem;
          z-index: 1;
          height: fit-content;
          max-height: fit-content;
          width: fit-content;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            max-height: 0;
            padding: 0;
          }
          to {
            opacity: 1;
            max-height: 100%;
            padding: 0.5rem 1rem;
          }
        }
      `}</style>
    </>
  );
}
