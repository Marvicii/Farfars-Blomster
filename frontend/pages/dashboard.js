import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { API_BASE_URL } from "../services/api";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if user is in session storage
    try {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        setUser(JSON.parse(cached));
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("Ignoring invalid authUser cache", err);
    }

    // Verify user is authenticated by calling /me endpoint
    async function checkAuth() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          sessionStorage.setItem("authUser", JSON.stringify(data.user));
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>Loading...</div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Dashboard</h1>
      <p>Welcome, {user.name}!</p>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>

      {user.role === "admin" && (
        <div style={{ marginTop: "2rem" }}>
          <h2>Admin Panel</h2>
          <p>You have admin access to manage the store.</p>
        </div>
      )}

      <style jsx>{`
        div {
          max-width: 600px;
          margin: 0 auto;
        }
        h1 {
          color: #2c3e50;
        }
        h2 {
          color: #34495e;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
}
