import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { productsAPI, API_BASE_URL } from "../services/api";
import {
  interactable,
  text,
  backgroundColors,
  errorColors,
  decorationColors,
} from "../assets/styles/variables";
import Card from "../compontents/card";
import Button from "../compontents/button";
import Garentee from "../sections/product_garentee";
import { useCart } from "../context/CartContext";

/**
 * Products Page (Vores Udvalg / Our Selection)
 *
 * Main products listing page with:
 * - Product grid display (12 items per page)
 * - Sorting by date (newest/oldest)
 * - Filtering by event type
 * - Search functionality with debounce
 * - Admin edit functionality
 * - Pagination
 */
export default function VoresUdvalg() {
  const router = useRouter();

  // State: products, loading, and error handling
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // User and UI state
  const [user, setUser] = useState(null);
  const [sort, setSort] = useState("newest"); // Sort order
  const [selectedEvent, setSelectedEvent] = useState(""); // Event filter
  const [searchTerm, setSearchTerm] = useState(""); // Search query
  const [eventOptions, setEventOptions] = useState([]); // Available events list
  const [currentPage, setCurrentPage] = useState(1); // Current pagination page
  const itemsPerPage = 12;

  // Load user session and event options on mount
  useEffect(() => {
    loadEventNames();
    // Load authenticated user from session storage
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        try {
          setUser(JSON.parse(cached));
        } catch (err) {
          console.warn("Invalid authUser cache", err);
        }
      }
    }
  }, []);

  // Handle query parameters for event filter and fetch products
  useEffect(() => {
    if (router.isReady) {
      // Check if URL has event query parameter
      if (router.query.events) {
        setSelectedEvent(router.query.events);
      }
      setCurrentPage(1);
      // Fetch products with filters from URL
      fetchProducts({
        sort,
        events: router.query.events ? [router.query.events] : [],
        search: searchTerm,
      });
    }
  }, [router.isReady]);

  /**
   * getEventNames - Fetch event names from API or return cached version
   * Uses session storage to avoid repeated API calls
   */
  const getEventNames = async () => {
    if (sessionStorage.getItem("eventNames")) {
      return JSON.parse(sessionStorage.getItem("eventNames"));
    }
    const data = await productsAPI.getEventNames();
    sessionStorage.setItem("eventNames", JSON.stringify(data));
    return data;
  };

  /**
   * loadEventNames - Load available events and populate dropdown
   */
  const loadEventNames = async () => {
    try {
      const names = await getEventNames();
      setEventOptions(names);
    } catch (err) {
      console.error("fejlede ved at finde anlednings navne", err);
    }
  };

  /**
   * fetchProducts - Fetch products from API with filters
   * Params: sort (newest/oldest), events (array), search (string)
   */
  const fetchProducts = async (
    filters = {
      sort,
      events: selectedEvent ? [selectedEvent] : [],
      search: searchTerm,
    }
  ) => {
    try {
      setLoading(true);
      const data = await productsAPI.getAll(filters);
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * handleSortChange - Update sort order and refetch products
   */
  const handleSortChange = async (e) => {
    const value = e.target.value;
    setSort(value);
    setCurrentPage(1);
    await fetchProducts({
      sort: value,
      events: selectedEvent ? [selectedEvent] : [],
      search: searchTerm,
    });
  };

  /**
   * handleEventChange - Update event filter and refetch products
   */
  const handleEventChange = async (e) => {
    const value = e.target.value;
    setSelectedEvent(value);
    setCurrentPage(1);
    await fetchProducts({
      sort,
      events: value ? [value] : [],
      search: searchTerm,
    });
  };

  // Debounced search - wait 250ms after user stops typing before fetching
  useEffect(() => {
    if (!router.isReady) return;

    const debounce = setTimeout(() => {
      setCurrentPage(1);
      fetchProducts({
        sort,
        events: selectedEvent
          ? [selectedEvent]
          : router.query.events
          ? [router.query.events]
          : [],
        search: searchTerm,
      });
    }, 250);
    return () => clearTimeout(debounce);
  }, [searchTerm, router.isReady, sort, selectedEvent]);

  // Check if user is admin for edit permissions
  const isAdmin = user?.role === "admin";

  // Pagination calculations
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = products.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  /**
   * getPaginationPages - Generate page numbers to show
   * Shows current page ± 2 pages (5 pages total)
   */
  const getPaginationPages = () => {
    const pages = [];
    const maxPagesToShow = 5; // Current + 2 before + 2 after
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) pages.push("...");
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <>
      <section id='filter-and-intro'>
        <h1>{isAdmin ? "Administrer produkter" : "Vores Udvalg"}</h1>
        {isAdmin && (
          <Button
            id='btn_new'
            href='/product/new'
            btnText='Opret nyt produkt'
          />
        )}
        {error && <p className='error'>Fejl: {error}</p>}
        <div className='filter-group'>
          <label htmlFor='sort'>Sortér</label>
          <div className='select-container'>
            <select id='sort' value={sort} onChange={handleSortChange}>
              <option value='newest'>Nyeste</option>
              <option value='oldest'>Ældste</option>
              <option value='cheapest'>Billigste</option>
              <option value='most_expensive'>Dyreste</option>
            </select>
            <span className='select-icon material-symbols-outlined'>
              expand_more
            </span>
          </div>
        </div>

        <div className='filter-group'>
          <label htmlFor='events'>Anledning</label>
          <div className='select-container'>
            <select
              id='events'
              value={selectedEvent}
              onChange={handleEventChange}
            >
              <option value=''>Alle anledninger</option>
              {eventOptions.length === 0 && (
                <option disabled>Ingen anledninger fundet</option>
              )}
              {eventOptions.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
            <span className='select-icon material-symbols-outlined'>
              expand_more
            </span>
          </div>
        </div>
        <div className='filter-group search'>
          <label htmlFor='search'>Søg</label>
          <input
            id='search'
            type='text'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder='Søg efter navn eller beskrivelse'
          />
        </div>
      </section>

      <section id='products'>
        {loading && (
          <div className='overlay' style={{ zIndex: 2 }}>
            <div className='spinner' aria-label='Indlæser produkter' />
          </div>
        )}
        <svg
          className='products-bg-svg'
          width='1440'
          height='754'
          viewBox='0 0 1440 754'
          xmlns='http://www.w3.org/2000/svg'
        >
          <g className='bg-shape'>
            <path d='M444.38 753.551C794.615 753.551 1078.54 473.183 1078.54 127.331C1078.54 -218.52 794.615 -498.889 444.38 -498.889C94.1458 -498.889 -189.775 -218.52 -189.775 127.331C-189.775 473.183 94.1458 753.551 444.38 753.551Z' />
            <path d='M1004.55 753.551C1354.79 753.551 1638.71 473.183 1638.71 127.331C1638.71 -218.52 1354.79 -498.889 1004.55 -498.889C654.317 -498.889 370.396 -218.52 370.396 127.331C370.396 473.183 654.317 753.551 1004.55 753.551Z' />
            <path d='M724.466 688.842C1074.7 688.842 1358.62 408.474 1358.62 62.622C1358.62 -283.23 1074.7 -563.598 724.466 -563.598C374.232 -563.598 90.3105 -283.23 90.3105 62.622C90.3105 408.474 374.232 688.842 724.466 688.842Z' />
          </g>
        </svg>
        {paginatedProducts.map((product) => (
          <Card
            key={product.id}
            type='productCard'
            title={product.name}
            mainText={product.description}
            price={
              product.price_points && product.price_points.length > 0
                ? (() => {
                    const min = Math.min(...product.price_points);
                    const max = Math.max(...product.price_points);
                    return min === max ? `${min}kr` : `${min}-${max}kr`;
                  })()
                : null
            }
            imageHref={
              product.thumbnail_url
                ? `${API_BASE_URL}${product.thumbnail_url}`
                : null
            }
            id={product.id}
            isAdmin={user?.role === "admin"}
          />
        ))}

        {totalPages > 1 && (
          <div className='pagination-controls'>
            {currentPage !== 1 && (
              <button
                onClick={() => setCurrentPage(1)}
                className='pagination-btn'
              >
                <span className='material-symbols-outlined'>first_page</span>
              </button>
            )}

            {getPaginationPages().map((page, index) => {
              if (page === "...") {
                return (
                  <span key={`dots-${index}`} className='pagination-dots'>
                    ...
                  </span>
                );
              }
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  disabled={currentPage === page}
                  className={`pagination-btn ${
                    currentPage === page ? "active" : ""
                  }`}
                >
                  {page}
                </button>
              );
            })}

            {currentPage !== totalPages && (
              <button
                onClick={() => setCurrentPage(totalPages)}
                className='pagination-btn'
              >
                <span className='material-symbols-outlined'>last_page</span>
              </button>
            )}
          </div>
        )}
      </section>

      {!isAdmin && <Garentee />}

      <style jsx>{`
        #filter-and-intro {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          background-color: ${backgroundColors.LightBackground};
          padding: 8rem 5rem 2rem 5rem;
        }
        #products {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          padding: 2rem 10vw 5rem 10vw;
          background: ${backgroundColors.radiantBackground};
          position: relative;
          gap: 2rem;
          overflow: hidden;
        }

        .products-bg-svg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: auto;
          z-index: 0;
        }

        .products-bg-svg .bg-shape path {
          fill: ${decorationColors.LightSecDecoration};
          opacity: 0.1;
        }
        #btn_new,
        h1,
        .error {
          gap: 0.5rem;
          grid-column: span 4;
          text-align: center;
        }
        .product-card {
          z-index: 2;
        }
        .filter-group label {
          font-weight: 600;
          color: ${text.textColors};
          display: flex;
          align-items: center;
          flex-direction: row;
          gap: 0.5rem;
        }
        .select-container {
          position: relative;
          display: inline-block;
          width: 100%;
        }
        .select-icon {
          position: absolute;
          right: 0.5rem;
          top: 50%;
          transform: translateY(-50%) rotate(0deg);
          font-size: 2rem;
          color: ${interactable.btn_main};
          pointer-events: none;
          transition: 150ms ease;
        }
        .select-container:focus-within .select-icon {
          transform: translateY(-50%) rotate(-180deg);
          color: ${interactable.btn_hover};
        }
        .filter-group:focus-within .label-icon {
          transform: rotate(-180deg);
          color: ${interactable.btn_hover};
        }
        input[type="text"] {
          padding: 0.65rem 0.9rem;
          border-radius: 0.6rem;
          border: 2px solid ${interactable.btn_main};
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.04);
          transition: 250ms ease;
        }
        input[type="text"]:hover {
          border-color: ${interactable.btn_main};
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.06);
          transform: scale(1.02);
        }
        input[type="text"]:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
          transform: scale(1.01);
        }
        .search {
          grid-column: span 2;
          width: 80%;
          align-items: flex-end;
          display: flex;
          flex-direction: column;
        }
        #search {
          width: 80%;
        }
        select {
          width: 100%;
          padding: 0.65rem 2.4rem 0.65rem 0.9rem;
          border-radius: 0.6rem;
          border: 2px solid ${interactable.btn_main};
          font-size: 1rem;
          color: ${text.textColors};
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.04);
          appearance: none;
          transition: 250ms ease;
        }
        select:hover {
          border-color: ${interactable.btn_main};
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.06);
          transform: scale(1.02);
        }
        select:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
          transform: scale(1.01);
        }
        .error {
          background-color: ${errorColors.errorBackground};
          margin: 0.25rem 0 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          color: ${text.altTextColors};
          font-weight: 600;
        }
        .overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${backgroundColors.radiantBackground};
          opacity: 0.8;
          z-index: 1;
        }
        .spinner {
          width: 2.5rem;
          height: 2.5rem;
          border: 0.3rem solid ${interactable.btn_main};
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .pagination-controls {
          grid-column: span 4;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-top: 2rem;
          z-index: 2;
        }

        .pagination-btn {
          width: 2.5rem;
          height: 2.5rem;
          padding: 0;
          border: none;
          border-radius: 50%;
          background-color: ${interactable.btn_main};
          color: ${text.whiteText};
          font-weight: 600;
          cursor: pointer;
          transition: all 250ms ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pagination-btn:hover:not(:disabled) {
          background-color: ${interactable.btn_hover};
          transform: scale(1.05);
        }

        .pagination-btn:disabled {
          background-color: ${backgroundColors.LightBackground};
          cursor: default;
          color: ${text.textColors};
          transform: scale(0.9);
        }
        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #filter-and-intro {
            grid-template-columns: repeat(2, 1fr);
            column-gap: 3rem;
          }
          #btn_new,
          h1,
          .error {
            grid-column: span 2;
          }

          .search {
            width: 80%;
            margin: auto;
            align-items: flex-start;
          }
          #search {
            width: 100%;
          }

          #products {
            grid-template-columns: repeat(3, 1fr);
            padding: 2rem 7vw 5rem 7vw;
          }

          .pagination-controls {
            grid-column: span 3;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #filter-and-intro {
            padding: 8rem 2rem 2rem 2rem;
            grid-template-columns: repeat(2, 1fr);
            column-gap: 2rem;
          }
          #btn_new,
          h1,
          .error {
            grid-column: span 2;
          }

          .search {
            width: 100%;
            margin: auto;
            align-items: flex-start;
          }
          #search {
            width: 100%;
          }

          #products {
            grid-template-columns: repeat(2, 1fr);
            padding: 2rem 5vw 5rem 5vw;
          }

          .pagination-controls {
            grid-column: span 2;
          }
        }
      `}</style>
    </>
  );
}
