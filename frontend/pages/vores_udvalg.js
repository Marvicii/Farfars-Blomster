import { useState, useEffect } from "react";
const { productsAPI } = require("../services/api");

export default function VoresUdvalg() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getEventNames();
    fetchProducts();
  }, []);

  const getEventNames = async () => {
    if (typeof window === "undefined") return;
    const eventNameStorage = sessionStorage.getItem("eventName");
    if (eventNameStorage) return;
    try {
      const eventNames = await productsAPI.getEventNames();
      sessionStorage.setItem("eventName", JSON.stringify(eventNames));
    } catch (err) {
      console.error("Failed to fetch event names:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getAll();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <main>
      <h1>Vores Udvalg</h1>
      <p>Se alle vores blomster og produkter</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "20px",
          marginTop: "20px",
        }}
      >
        {products.map((product) => (
          <div
            key={product.id}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              borderRadius: "8px",
            }}
          >
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <p>
              <strong>Pris: {product.price} kr</strong>
            </p>
            <p>På lager: {product.stock}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
