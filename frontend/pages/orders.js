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

export default function Orders() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersByDate, setOrdersByDate] = useState({});
  const [availableDates, setAvailableDates] = useState([]);
  const [currentDateIndex, setCurrentDateIndex] = useState(0);
  const [error, setError] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatLocalDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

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

  // Helper function to parse customer_info consistently
  const parseCustomerInfo = (customerInfo) => {
    if (typeof customerInfo === "string") {
      try {
        return JSON.parse(customerInfo);
      } catch {
        return {};
      }
    }
    return customerInfo || {};
  };

  // Helper function to group orders by delivery date
  const groupOrdersByDate = (data) => {
    const grouped = {};
    for (const order of data) {
      const customerInfo = parseCustomerInfo(order.customer_info);
      const deliveryDate = customerInfo?.deliveryDate;

      if (!deliveryDate) continue;

      if (!grouped[deliveryDate]) {
        grouped[deliveryDate] = [];
      }
      grouped[deliveryDate].push({
        ...order,
        customer_info: customerInfo,
      });
    }
    return grouped;
  };

  useEffect(() => {
    if (!user) return;

    async function fetchOrders() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/orders`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setOrders(data);

        // Group orders by delivery date
        const grouped = groupOrdersByDate(data);

        // Ensure today is always present even if no orders
        const todayStr = formatLocalDate(new Date());
        const dates = Object.keys(grouped);
        if (!dates.includes(todayStr)) {
          dates.push(todayStr);
        }

        // Sort dates ascending (oldest/today first)
        dates.sort((a, b) => a.localeCompare(b));

        setOrdersByDate(grouped);
        setAvailableDates(dates);

        // Default to today if available, otherwise first date
        const todayIndex = dates.indexOf(todayStr);
        setCurrentDateIndex(todayIndex >= 0 ? todayIndex : 0);
      } catch (err) {
        setError(err.message || "Kunne ikke hente ordrer");
      }
    }

    fetchOrders();
  }, [user]);

  const goToPreviousDate = () => {
    if (currentDateIndex > 0) {
      setCurrentDateIndex(currentDateIndex - 1);
    }
  };

  const goToNextDate = () => {
    if (currentDateIndex < availableDates.length - 1) {
      setCurrentDateIndex(currentDateIndex + 1);
    }
  };

  const toggleDeliveryStatus = async (orderId, currentStatus) => {
    try {
      const newStatus = currentStatus ? null : new Date().toISOString();
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivered_at: newStatus }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Refresh orders
      const ordersRes = await fetch(`${API_BASE_URL}/api/orders`, {
        credentials: "include",
      });
      if (!ordersRes.ok) throw new Error(`HTTP ${ordersRes.status}`);
      const data = await ordersRes.json();
      setOrders(data);

      // Re-group using helper function
      const grouped = groupOrdersByDate(data);
      setOrdersByDate(grouped);
    } catch (err) {
      alert("Fejl ved opdatering: " + err.message);
    }
  };

  if (loading) {
    return <div className='loadingContainer'>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  const currentDate = availableDates[currentDateIndex];
  const todayStr = formatLocalDate(new Date());
  const tomorrowStr = formatLocalDate(
    new Date(Date.now() + 24 * 60 * 60 * 1000)
  );
  const isToday = currentDate === todayStr;
  const isTomorrow = currentDate === tomorrowStr;
  const currentOrders = currentDate ? ordersByDate[currentDate] || [] : [];

  return (
    <>
      <section id='orders'>
        <Head>
          <title>Ordrer - Farfars Blomster</title>
          <meta name='robots' content='noindex, nofollow' />
        </Head>

        <div className='header'>
          <Link href='/dashboard' className='backLink'>
            <span className='material-symbols-outlined'>arrow_back</span>
            Tilbage til dashboard
          </Link>
          <h1>Ordrer</h1>
        </div>

        {error ? (
          <p className='error'>{error}</p>
        ) : availableDates.length === 0 ? (
          <p className='noOrders'>Ingen ordrer fundet</p>
        ) : (
          <>
            <div className='dateNavigation'>
              <button
                onClick={goToPreviousDate}
                disabled={currentDateIndex === 0}
                className='navButton'
              >
                <span className='material-symbols-outlined'>chevron_left</span>
                Tidligere
              </button>

              <h2 className='currentDate'>
                {isToday
                  ? "I dag"
                  : isTomorrow
                  ? "I morgen"
                  : new Date(currentDate + "T00:00:00").toLocaleDateString(
                      "da-DK",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
              </h2>

              <button
                onClick={goToNextDate}
                disabled={currentDateIndex === availableDates.length - 1}
                className='navButton olderButton'
              >
                Senere
                <span className='material-symbols-outlined'>chevron_right</span>
              </button>
            </div>

            {currentOrders.length === 0 ? (
              <p className='noOrders'>der er ingen ordrer for idag.</p>
            ) : (
              <div className='ordersGrid'>
                {currentOrders.map((order) => {
                  const customerInfo = order.customer_info || {};
                  const isDelivered = Boolean(order.delivered_at);

                  // Parse products if they're stored as JSON string
                  let products = order.products;
                  if (typeof products === "string") {
                    try {
                      products = JSON.parse(products);
                    } catch {
                      products = [];
                    }
                  }

                  return (
                    <div
                      key={order.id}
                      className={`orderCard ${isDelivered ? "delivered" : ""}`}
                    >
                      <div className='orderHeader'>
                        <span className='orderId'>
                          #{String(order.id).padStart(8, "0")}
                        </span>
                        <span className='deliveryType'>
                          {order.delivery ? "Levering" : "Afhentning"}
                        </span>
                      </div>
                      <hr />
                      <div className='customerInfo'>
                        <h3>
                          {customerInfo.firstName} {customerInfo.lastName}
                        </h3>
                        <p>{customerInfo.email}</p>
                        <p>{customerInfo.phone}</p>
                        {order.delivery && order.delivery_address && (
                          <p className='address'>
                            <span className='material-symbols-outlined'>
                              location_on
                            </span>
                            {order.delivery_address}
                          </p>
                        )}
                      </div>
                      <hr />
                      <div className='productsSection'>
                        <h4>Produkter:</h4>
                        <ul>
                          {Array.isArray(products) &&
                            products.map((product, idx) => (
                              <li key={idx}>
                                {product.quantity}x {product.name} -{" "}
                                {product.price} kr
                                {product.customerNotes && (
                                  <p className='productNote'>
                                    <strong>Note:</strong>{" "}
                                    {product.customerNotes}
                                  </p>
                                )}
                                {Array.isArray(product.addOns) &&
                                  product.addOns.length > 0 && (
                                    <ul className='addOns'>
                                      {product.addOns.map((addOn, addIdx) => (
                                        <li key={addIdx}>
                                          + {addOn.name} ({addOn.price} kr)
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                              </li>
                            ))}
                        </ul>
                      </div>
                      <hr />
                      <div className='orderFooter'>
                        <span className='total'>
                          Total: {order.total_amount} kr
                        </span>
                        <button
                          onClick={() =>
                            toggleDeliveryStatus(order.id, isDelivered)
                          }
                          className={`statusButton ${
                            isDelivered ? "delivered" : "pending"
                          }`}
                        >
                          {isDelivered
                            ? order.delivery
                              ? "Marker som ikke leveret"
                              : "Marker som ikke hentet"
                            : order.delivery
                            ? "Marker som leveret"
                            : "Marker som hentet"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        <button
          className={`scrollToTop ${showScrollTop ? "show" : ""}`}
          onClick={scrollToTop}
        >
          <span className='material-symbols-outlined'>arrow_upward</span>
        </button>
      </section>

      <style jsx>{`
        #orders {
          min-height: 70vh;
          background-color: ${backgroundColors.MidBackground};
          padding: 10rem 5vw 2rem 5vw;
        }

        .header {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
          text-align: center;
        }

        .backLink {
          position: absolute;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: fit-content;
          padding: 0.5rem 1rem;
          background-color: ${errorColors.errorBackground};
          border-radius: 5000px;
          transition: 250ms ease;
          font-weight: 600;
        }

        .backLink:hover {
          background-color: ${errorColors.errorHover};
          transform: translateY(-0.1rem) scale(1.02);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        }

        .dateNavigation {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          gap: 2rem;
          background-color: ${backgroundColors.actuallyWhite};
          padding: 1.5rem;
          border-radius: 1rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .navButton {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background-color: ${interactable.btn_main};
          border: none;
          border-radius: 5000px;
          cursor: pointer;
          transition: 250ms ease;
          font-weight: 600;
          font-size: 1rem;
          width: fit-content;
          margin: 0 auto;
        }
        .olderButton {
          text-align: right;
        }
        .navButton:disabled {
          background-color: ${backgroundColors.MidBackground};
          cursor: not-allowed;
          opacity: 0.5;
        }

        .navButton:hover:not(:disabled) {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem) scale(1.02);
        }

        .currentDate {
          font-size: 1.5rem;
          text-align: center;
          flex: 1;
          text-transform: capitalize;
        }

        .ordersGrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .orderCard {
          background-color: ${backgroundColors.actuallyWhite};
          border-radius: 1rem;
          padding: 1.5rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          border: 3px solid transparent;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          transition: 250ms ease;
        }

        .orderCard.delivered {
          border-color: ${decorationColors.DarkDecoration};
          background-color: transparent;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) inset;
          opacity: 0.9;
        }
        .orderCard.delivered hr {
          border-color: ${text.textColors};
        }
        .orderCard.delivered .deliveryType {
          background-color: ${text.textColors};
          color: ${text.altTextColors};
        }
        .orderCard hr {
          border: 1px solid ${decorationColors.DarkDecoration};
          border-radius: 0.5rem;
        }
        .orderHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 0.75rem;
        }

        .orderId {
          font-weight: bold;
          font-size: 1.1rem;
        }

        .deliveryType {
          padding: 0.25rem 0.75rem;
          border-radius: 5000px;
          font-size: 0.9rem;
          font-weight: 600;
          background-color: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
        }

        .customerInfo h3 {
          margin-bottom: 0.5rem;
          font-size: 1.2rem;
        }

        .customerInfo p {
          margin: 0.25rem 0;
          color: ${text.textColors};
        }

        .address {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
          font-weight: 600;
        }

        .productsSection h4 {
          margin-bottom: 0.5rem;
        }

        .productsSection ul {
          list-style: none;
          padding-left: 0.5rem;
        }

        .productNote {
          margin: 0.5rem 0 0 0;
          padding: 0.5rem;
          background-color: ${backgroundColors.LightBackground};
          border-radius: 0.25rem;
          font-size: 0.9rem;
          font-style: italic;
        }

        .addOns {
          margin-top: 0.25rem;
          padding-left: 1.5rem;
          font-size: 0.9rem;
          color: ${text.textColors};
        }

        .orderFooter {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
          padding-top: 1rem;
        }

        .total {
          font-size: 1.2rem;
          font-weight: bold;
        }

        .statusButton {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 5000px;
          cursor: pointer;
          transition: 250ms ease;
          font-weight: 600;
          color: ${text.textColors};
        }

        .statusButton.pending {
          background-color: ${interactable.btn_main};
        }
        .statusButton.pending:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }

        .statusButton.delivered {
          background-color: ${errorColors.errorBackground};
        }
        .statusButton.delivered:hover {
          background-color: ${errorColors.errorHover};
        }

        .statusButton:hover {
          transform: translateY(-0.1rem) scale(1.02);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        }

        .error {
          text-align: center;
          background-color: ${errorColors.errorBackground};
          padding: 1rem 2rem;
          border-radius: 1rem;
          font-weight: 600;
          font-size: 1.2rem;
        }

        .noOrders {
          text-align: center;
          font-size: 1.2rem;
        }

        .loadingContainer {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 70vh;
          font-size: 1.5rem;
        }

        .scrollToTop {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          width: 3.5rem;
          height: 3.5rem;
          border-radius: 50%;
          background-color: ${interactable.btn_main};
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          transition: all 350ms cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 1000;
          transform: translateY(calc(100% + 2rem));
          opacity: 0;
          pointer-events: none;
        }

        .scrollToTop.show {
          transform: translateY(0);
          opacity: 1;
          pointer-events: auto;
        }

        .scrollToTop:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.2rem) scale(1.1);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
        }

        .scrollToTop .material-symbols-outlined {
          font-size: 1.75rem;
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          .orderFooter {
            flex-direction: column;
            margin: 0;
            justify-content: space-between;
            gap: 1rem;
            align-items: center;
            height: 100%;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          .ordersGrid {
            grid-template-columns: 1fr;
          }
          .dateNavigation {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }
          .currentDate {
            grid-column: span 2;
            grid-row: 1;
          }
        }
      `}</style>
    </>
  );
}
