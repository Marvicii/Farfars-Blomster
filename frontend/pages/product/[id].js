import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { productsAPI, API_BASE_URL } from "../../services/api";

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getById(id);
      setProduct(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!product) return <div>Produkt ikke fundet</div>;

  return (
    <main>
      <button onClick={() => router.back()}>← Tilbage</button>

      <h1>{product.name}</h1>

      {product.image_urls && product.image_urls.length > 0 && (
        <div>
          {product.image_urls.map((url, idx) => (
            <img
              key={idx}
              src={`${API_BASE_URL}${url}`}
              alt={`${product.name} ${idx + 1}`}
            />
          ))}
        </div>
      )}

      <p>{product.description}</p>

      {product.price_points && product.price_points.length > 0 && (
        <p>
          <strong>Prispunkter: {product.price_points.join(", ")} kr</strong>
        </p>
      )}

      {product.thumbnail_urls && product.thumbnail_urls.length > 0 && (
        <div>
          <h3>Thumbnails</h3>
          {product.thumbnail_urls.map((url, idx) => (
            <img
              key={idx}
              src={`${API_BASE_URL}${url}`}
              alt={`Thumbnail ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </main>
  );
}
