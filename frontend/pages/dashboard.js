import { useEffect, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import { API_BASE_URL } from "../services/api";
import {
  backgroundColors,
  text,
  interactable,
  decorationColors,
  errorColors,
} from "../assets/styles/variables";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderStats, setOrderStats] = useState({
    todayTotal: 0,
    todayDeliveries: 0,
    todayPickups: 0,
    todayDeliveryAddresses: [],
    futurePending: 0,
    futureDeliveriesByDate: {},
    loading: false,
    error: null,
    lastUpdated: null,
  });

  // Worker notes (backend)
  const [notes, setNotes] = useState("");
  const [notesSavedAt, setNotesSavedAt] = useState(null);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState(null);

  // Fetch notes on load
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    const fetchNotes = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/notes`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const notesList = await res.json();

        // Get the most recent note
        if (isMounted && Array.isArray(notesList) && notesList.length > 0) {
          const latest = notesList[0];
          setNotes(latest.content);
          setNotesSavedAt(latest.updated_at);
        }
      } catch (err) {
        if (isMounted) {
          setNotesError(err.message);
        }
      }
    };

    fetchNotes();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const saveNotes = async () => {
    if (!notes.trim()) return;

    setNotesLoading(true);
    setNotesError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/notes`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: notes }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const saved = await res.json();
      setNotesSavedAt(saved.updated_at);

      // Auto-clear saved timestamp after 5 seconds
      const timeout = setTimeout(() => {
        setNotesSavedAt(null);
      }, 5000);

      return () => clearTimeout(timeout);
    } catch (err) {
      setNotesError(err.message || "Fejl ved gemning af noter");
    } finally {
      setNotesLoading(false);
    }
  };

  const logout = () => {
    try {
      sessionStorage.removeItem("authUser");
    } catch {}
    router.push("/login");
  };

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

  // Fetch order stats once authenticated
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    const formatLocalDate = (date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };

    async function fetchStats() {
      setOrderStats((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await fetch(`${API_BASE_URL}/api/orders`, {
          credentials: "include",
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const orders = await res.json();

        const todayStr = formatLocalDate(new Date());
        let todayTotal = 0;
        let todayDeliveries = 0;
        let todayPickups = 0;
        let todayDeliveryAddresses = [];
        let futurePending = 0;
        let futureDeliveriesByDate = {};

        for (const o of orders) {
          const deliveryDate = o?.customer_info?.deliveryDate;
          const isDelivered = Boolean(o?.delivered_at);
          if (!deliveryDate || isDelivered) continue;

          if (deliveryDate === todayStr) {
            todayTotal += 1;
            const isDelivery = Boolean(o?.delivery);
            const address = o?.delivery_address || null;
            if (isDelivery) {
              todayDeliveries += 1;
              if (address) todayDeliveryAddresses.push(address);
            } else {
              todayPickups += 1;
            }
          } else if (deliveryDate > todayStr) {
            futurePending += 1;
            if (!futureDeliveriesByDate[deliveryDate]) {
              futureDeliveriesByDate[deliveryDate] = 0;
            }
            futureDeliveriesByDate[deliveryDate] += 1;
          }
        }

        if (isMounted) {
          setOrderStats({
            todayTotal,
            todayDeliveries,
            todayPickups,
            todayDeliveryAddresses,
            futurePending,
            futureDeliveriesByDate,
            loading: false,
            error: null,
            lastUpdated: new Date().toISOString(),
          });
        }
      } catch (err) {
        if (isMounted) {
          setOrderStats({
            todayTotal: 0,
            todayDeliveries: 0,
            todayPickups: 0,
            todayDeliveryAddresses: [],
            futurePending: 0,
            futureDeliveriesByDate: {},
            loading: false,
            error: err.message || "Kunne ikke hente ordre",
            lastUpdated: null,
          });
        }
      }
    }

    // make fetch callable elsewhere
    (window.__refreshOrderStats = fetchStats)();
    return () => {
      isMounted = false;
    };
  }, [user]);

  if (loading) {
    return <div className='loadingContainer'>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <section id='dashboard'>
        <Head>
          <meta name='robots' content='noindex, nofollow' />
        </Head>
        <div id='welcomeSection'>
          <h1>Dashboard</h1>
          <p>Velkommen {user.name}.</p>
          <hr />
        </div>
        <div id='userSpecificSection'>
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          <p>
            <strong>Rolle:</strong> {user.role}
          </p>
          <div className='quickActions'>
            <h3>Hurtige handlinger</h3>
            <div className='actionsRow'>
              <Link href='/products' className='btn'>
                Produkter
              </Link>
              <Link href='/product/new' className='btn'>
                Tilføj produkt
              </Link>
              <button type='button' className='logout-btn' onClick={logout}>
                Log ud
              </button>
            </div>
          </div>

          <div id='workerNotes'>
            <h3>Dagens noter</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder='Skriv korte beskeder til teamet'
              rows={4}
            />
            <button
              className='notes_btn'
              type='button'
              onClick={saveNotes}
              disabled={!notes?.trim() || notesLoading}
            >
              {notesLoading ? "Gemmer..." : "Gem noter"}
            </button>
            <Link href='/notes' className='notes_btn'>
              Alle noter
            </Link>
            {notesSavedAt && (
              <small id='notesSavedAt'>
                Gemt: {new Date(notesSavedAt).toLocaleString("da-DK")}
              </small>
            )}
            {notesError && <small>Fejl: {notesError}</small>}
          </div>
        </div>
        <div id='orderStats'>
          <h2>Ordrestatus</h2>
          <div className='statsHeader'>
            <button
              type='button'
              onClick={() => window.__refreshOrderStats?.()}
              disabled={orderStats.loading}
            >
              <span class='material-symbols-outlined'>refresh</span>
            </button>
            {orderStats.lastUpdated && (
              <small>
                Sidst opdateret:{" "}
                {new Date(orderStats.lastUpdated).toLocaleTimeString("da-DK", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
            )}
          </div>
          {orderStats.loading ? (
            <p>Henter ordre...</p>
          ) : orderStats.error ? (
            <p className='errorText'>Fejl: {orderStats.error}</p>
          ) : (
            <>
              <hr />
              {orderStats.todayTotal > 0 && (
                <div className='todayStatsSection'>
                  <ul>
                    <li>I dag i alt: {orderStats.todayTotal}</li>
                    {orderStats.todayDeliveries > 0 && (
                      <li>- Leveringer i dag: {orderStats.todayDeliveries}</li>
                    )}
                    {orderStats.todayPickups > 0 && (
                      <li>- Afhentninger i dag: {orderStats.todayPickups}</li>
                    )}
                  </ul>
                  {orderStats.todayDeliveries > 0 && (
                    <div className='deliveryAddressesSection'>
                      <b>Leveringsadresser i dag:</b>
                      <ul>
                        {orderStats.todayDeliveryAddresses.map((addr, i) => (
                          <li key={i}>{addr}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              {Object.keys(orderStats.futureDeliveriesByDate).length > 0 && (
                <div className='futureDeliveriesSection'>
                  <b>Kommende leveringer:</b>
                  <ul>
                    {Object.keys(orderStats.futureDeliveriesByDate)
                      .sort()
                      .map((date) => (
                        <li key={date}>
                          {new Date(date + "T00:00:00").toLocaleDateString(
                            "da-DK"
                          )}
                          : {orderStats.futureDeliveriesByDate[date]} leveringer
                        </li>
                      ))}
                  </ul>
                </div>
              )}
              <hr />
              <Link href='/orders' className='ordersLink'>
                Se alle ordre{" "}
                <span class='material-symbols-outlined'>arrow_forward_ios</span>
              </Link>
            </>
          )}
        </div>
      </section>

      <style jsx>{`
        #dashboard {
          min-height: 70vh;
          background-color: ${backgroundColors.LightBackground};
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem 5rem;
          padding: 0 0 2rem 0;
        }
        #welcomeSection {
          grid-column: span 2;
          text-align: center;
          height: fit-content;
          background-color: ${backgroundColors.actuallyWhite};
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.4);
          padding: 8rem 10vw 2rem 10vw;
        }
        #welcomeSection hr {
          margin: 1rem auto;
          width: 80%;
          border: ${decorationColors.DarkDecoration} 1px solid;
          border-radius: 1rem;
        }

        #userSpecificSection {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-left: 10vw;
          width: calc(100% - 10vw);
        }
        #userSpecificSection .actionsRow {
          display: flex;
          gap: 1rem;
          flex-wrap: nowrap;
          justify-content: space-between;
          background-color: ${backgroundColors.MidBackground};
          border-radius: 5000px;
        }
        #userSpecificSection .actionsRow .btn {
          background-color: ${interactable.btn_main};
          width: fit-content;
          padding: 0.5rem 1rem;
          border-radius: 5000px;
          text-align: center;
          font-weight: 600;
          transition: 250ms ease;
        }
        #userSpecificSection .actionsRow .btn:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          transform: translateY(-0.1rem) scale(1.02);
        }
        .quickActions {
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          border: ${interactable.btn_hover} 2px solid;
          padding: 1rem;
          border-radius: 1rem;
          background-color: ${backgroundColors.actuallyWhite};
        }
        #workerNotes {
          display: grid;
          grid-template-columns: 1fr 1fr;
          margin-top: 1rem;
          gap: 1rem;
        }
        #workerNotes h3 {
          height: fit-content;
          text-align: center;
          grid-column: span 2;
        }
        #workerNotes textarea {
          grid-column: span 2;
          width: 100%;
          resize: vertical;
          font-size: 1rem;
          border: 2px solid ${interactable.btn_main};
          padding: 0.5rem;
          transition: 250ms ease;
          border-radius: 0.25rem;
        }
        #workerNotes textarea:focus {
          border: 2px solid ${interactable.btn_hover};
          outline: none;
          box-shadow: 0 0 8px ${interactable.btn_hover};
        }
        #workerNotes .notes_btn {
          background-color: ${interactable.btn_main};
          padding: 0.5rem 1rem;
          border-radius: 5000px;
          text-align: center;
          width: fit-content;
          margin: 0 auto;
          font-weight: 600;
          transition: 250ms ease;
          border: none;
          cursor: pointer;
        }
        #workerNotes .logout-btn {
          width: fit-content;
        }
        #workerNotes .notes_btn:disabled {
          background-color: ${interactable.btn_hover}80;
          cursor: not-allowed;
        }
        #workerNotes .notes_btn:hover:not(:disabled) {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          transform: translateY(-0.1rem) scale(1.02);
        }
        #workerNotes #notesSavedAt {
          display: block;
          text-align: center;
          grid-column: span 2;
          margin-top: 0.5rem;
          background-color: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          animation: fadeIn 250ms ease;
          overflow: hidden;
          max-height: 100%;
        }
        #orderStats {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-right: 10vw;
          width: calc(100% - 10vw);
        }
        #orderStats h2 {
          font-size: ${text.subheadingtext};
          text-align: center;
        }
        #orderStats hr {
          margin: 0.5rem 0;
          border: ${decorationColors.DarkDecoration} 1px solid;
          border-radius: 1rem;
        }
        #orderStats .errorText {
          background-color: ${errorColors.errorBackground};
          padding: 0.5rem;
          border-radius: 0.25rem;
          color: ${text.altTextColors};
          font-weight: 600;
          animation: fadeIn 250ms ease;
        }
        #orderStats .statsHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        #orderStats .statsHeader button {
          background-color: ${interactable.btn_main};
          border: none;
          padding: 0.5rem;
          border-radius: 50000px;
          height: fit-content;
          width: auto;
          cursor: pointer;
          transition: 250ms ease;
          aspect-ratio: 1 / 1;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        #orderStats .statsHeader button:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          transform: translateY(-0.1rem) scale(1.02);
        }
        #orderStats .ordersLink {
          display: flex;
          text-align: center;
          background-color: ${interactable.btn_main};
          width: fit-content;
          padding: 0.5rem 1rem;
          border-radius: 5000px;
          gap: 0.5rem;
          justify-content: center;
          align-items: center;
          margin: 0 auto;
          font-weight: 600;
          transition: 250ms ease;
        }
        #orderStats .ordersLink:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          transform: translateY(-0.1rem) scale(1.02);
        }
        #orderStats ul {
          list-style: none;
        }
        #orderStats ul li {
          margin-left: 2rem;
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #dashboard {
            grid-template-columns: 1fr;
          }
          #welcomeSection {
            grid-column: span 1;
          }
          #orderStats,
          #userSpecificSection {
            margin: 0 10vw;
            width: calc(100% - 20vw);
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #dashboard {
            grid-template-columns: 1fr;
          }
          #welcomeSection {
            grid-column: span 1;
            padding: 8rem 5vw 2rem 5vw;
          }
          #userSpecificSection .actionsRow {
            flex-direction: column;
            gap: 2.5rem;
            justify-content: center;
            align-items: center;
            background: transparent;
            border-radius: 0;
          }
          #orderStats,
          #userSpecificSection {
            margin: 0 5vw;
            width: calc(100% - 10vw);
          }
        }
      `}</style>
    </>
  );
}
