import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { productsAPI, API_BASE_URL } from "../services/api";
import {
  interactable,
  text,
  backgroundColors,
  errorColors,
} from "../assets/styles/variables";
import Card from "../compontents/card";
import Button from "../compontents/button";

export default function VoresUdvalg() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [sort, setSort] = useState("newest");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [eventOptions, setEventOptions] = useState([]);

  useEffect(() => {
    fetchProducts();
    loadEventNames();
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

  const getEventNames = async () => {
    if (sessionStorage.getItem("eventNames")) {
      return JSON.parse(sessionStorage.getItem("eventNames"));
    }
    const data = await productsAPI.getEventNames();
    sessionStorage.setItem("eventNames", JSON.stringify(data));
    return data;
  };

  const loadEventNames = async () => {
    try {
      const names = await getEventNames();
      setEventOptions(names);
    } catch (err) {
      console.error("fejlede ved at finde anlednings navne", err);
    }
  };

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

  const handleSortChange = async (e) => {
    const value = e.target.value;
    setSort(value);
    await fetchProducts({
      sort: value,
      events: selectedEvent ? [selectedEvent] : [],
      search: searchTerm,
    });
  };

  const handleEventChange = async (e) => {
    const value = e.target.value;
    setSelectedEvent(value);
    await fetchProducts({
      sort,
      events: value ? [value] : [],
      search: searchTerm,
    });
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchProducts({
        sort,
        events: selectedEvent ? [selectedEvent] : [],
        search: searchTerm,
      });
    }, 250);
    return () => clearTimeout(debounce);
  }, [searchTerm]);

  const isAdmin = user?.role === "admin";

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

      <section className='cards-section'>
        {loading && (
          <div className='overlay'>
            <div className='spinner' aria-label='Indlæser produkter' />
          </div>
        )}
        {products.map((product) => (
          <Card
            key={product.id}
            type='productCard'
            title={product.name}
            mainText={product.description}
            price={
              product.price_points && product.price_points.length > 0
                ? `Fra ${Math.min(...product.price_points)} kr`
                : null
            }
            imageHref={
              product.thumbnail_url
                ? `${API_BASE_URL}${product.thumbnail_url}`
                : null
            }
            id={product.id}
          />
        ))}
      </section>

      <style jsx>{`
        #filter-and-intro {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          background-color: ${backgroundColors.LightBackground};
          padding: 8rem 5rem 2rem 5rem;
        }
        #btn_new,
        h1,
        .error {
          gap: 0.5rem;
          grid-column: span 4;
          text-align: center;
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
          background: ${backgroundColors.whiteBackground};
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
        }
      `}</style>
    </>
  );
}
