import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { productsAPI, API_BASE_URL } from "../../services/api";
import { useCart } from "../../context/CartContext";
import Garentee from "../../sections/product_garentee";
import {
  decorationColors,
  errorColors,
  backgroundColors,
  interactable,
  text,
} from "../../assets/styles/variables";

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [customerNotes, setCustomerNotes] = useState("");
  const [selectedAddOns, setSelectedAddOns] = useState(new Set());
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [isShowingSuccess, setIsShowingSuccess] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 640;
      setIsMobile(mobile);
      moveTilkøb(mobile);
    };

    // Check on mount
    handleResize();

    // Listen for resize
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (product && relatedProducts.length > 0) {
      // Run initial DOM manipulation after product data loads
      const mobile = window.innerWidth <= 640;
      moveTilkøb(mobile);
    }
  }, [product, relatedProducts]);

  const moveTilkøb = (mobile) => {
    const tilkøbSection = document.querySelector(".tilkøb-section");
    const mediaSection = document.querySelector(".media");
    const notesSection = document.querySelector(".notes");

    if (!tilkøbSection || !mediaSection || !notesSection) return;

    if (mobile) {
      // Move after .notes
      notesSection.parentNode.insertBefore(
        tilkøbSection,
        notesSection.nextSibling
      );
    } else {
      // Move back to .media
      mediaSection.appendChild(tilkøbSection);
    }
  };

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

      // Set default selected price
      if (data.price_points && data.price_points.length > 0) {
        setSelectedPrice(data.price_points[0]);
      }

      // Load related products if added_product IDs exist
      if (data.added_product && data.added_product.length > 0) {
        try {
          const allProducts = await productsAPI.getAll();
          const related = allProducts.filter((p) =>
            data.added_product.includes(p.id)
          );
          setRelatedProducts(related);
        } catch (err) {
          console.error("Failed to load related products", err);
        }
      }

      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAddOn = (id) => {
    const newSet = new Set(selectedAddOns);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedAddOns(newSet);
  };

  const handleAddToCart = () => {
    let ChoosenAddOns = Array.from(selectedAddOns).map((addonId) => {
      const addon = relatedProducts.find((p) => p.id === addonId);
      return {
        id: addon.id,
        name: addon.name,
        price:
          addon.price_points && addon.price_points.length > 0
            ? Math.min(...addon.price_points)
            : 0,
      };
    });

    addToCart({
      id: product.id,
      name: product.name,
      price: selectedPrice || 0,
      quantity: quantity,
      image_url: product.image_urls?.[0] || null,
      customerNotes,
      selectedAddOns: ChoosenAddOns,
      multiplePurchase: product.multiplePurchase || false,
    });
    // Show button feedback
    setIsAddedToCart(true);
    setIsShowingSuccess(true);

    // Button reverts after 1500ms
    setTimeout(() => setIsAddedToCart(false), 1500);

    // Success message disappears after 3000ms
    setTimeout(() => setIsShowingSuccess(false), 3000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/cart");
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!product) return <div>Produkt ikke fundet</div>;

  return (
    <>
      <Head>
        <title>{product.name} | Farfars Blomster</title>
        <meta
          name='description'
          content={product.description || "Produkt hos Farfars Blomster"}
        />
        <meta property='og:type' content='product' />
        <meta property='og:title' content={product.name} />
        <meta
          property='og:description'
          content={product.description || "Produkt hos Farfars Blomster"}
        />
        {product.image_urls && product.image_urls.length > 0 && (
          <meta
            property='og:image'
            content={`${API_BASE_URL}${product.image_urls[0]}`}
          />
        )}
        {process.env.NEXT_PUBLIC_SITE_URL && (
          <link
            rel='canonical'
            href={`${process.env.NEXT_PUBLIC_SITE_URL}${router.asPath}`}
          />
        )}
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.name,
              description: product.description || undefined,
              image: (product.image_urls || []).map(
                (u) => `${API_BASE_URL}${u}`
              ),
              offers: (product.price_points || []).map((p) => ({
                "@type": "Offer",
                priceCurrency: "DKK",
                price: String(p),
                availability: "https://schema.org/InStock",
              })),
            }),
          }}
        />
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Forside",
                  item: process.env.NEXT_PUBLIC_SITE_URL || "",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Vores udvalg",
                  item: process.env.NEXT_PUBLIC_SITE_URL
                    ? `${process.env.NEXT_PUBLIC_SITE_URL}/products`
                    : "",
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: product.name,
                  item: process.env.NEXT_PUBLIC_SITE_URL
                    ? `${process.env.NEXT_PUBLIC_SITE_URL}${router.asPath}`
                    : "",
                },
              ],
            }),
          }}
        />
      </Head>

      <section className='product-detail'>
        <button onClick={() => router.back()} className='btn-ghost'>
          <span className='back-icon' aria-hidden='true'>
            &lt;
          </span>
          Tilbage
        </button>

        <aside className='media'>
          {product.image_urls && product.image_urls.length > 0 && (
            <figure className='product-image'>
              <img
                src={`${API_BASE_URL}${product.image_urls[selectedImageIndex]}`}
                alt={product.name}
              />
            </figure>
          )}

          {product.image_urls && product.image_urls.length > 1 && (
            <ul className='thumbs' aria-label='Vælg billede'>
              {product.image_urls.map((url, idx) => (
                <li key={idx}>
                  <button
                    type='button'
                    className={`thumb ${
                      selectedImageIndex === idx ? "active" : ""
                    }`}
                    onClick={() => setSelectedImageIndex(idx)}
                    aria-label={`Vis billede ${idx + 1}`}
                  >
                    <img
                      src={`${API_BASE_URL}${url}`}
                      alt={`${product.name} ${idx + 1}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {relatedProducts.length > 0 && (
            <fieldset className='tilkøb-section'>
              <legend>Tilkøb</legend>
              {relatedProducts.map((addon) => (
                <label key={addon.id} className='tilkøb-item'>
                  {addon.thumbnail_url && (
                    <img
                      src={`${API_BASE_URL}${addon.thumbnail_url}`}
                      alt={addon.name}
                    />
                  )}
                  <span className='addon-info'>
                    <strong>{addon.name}</strong>
                    {addon.price_points && addon.price_points.length > 0 && (
                      <span className='addon-price'>
                        {Math.min(...addon.price_points)}kr
                      </span>
                    )}
                  </span>
                  <input
                    type='checkbox'
                    checked={selectedAddOns.has(addon.id)}
                    onChange={() => toggleAddOn(addon.id)}
                    className='addon-checkbox'
                  />
                </label>
              ))}
            </fieldset>
          )}
        </aside>

        <div id='informational-section'>
          <h1>
            {product.name}
            <hr />
          </h1>
          <p className='description'>{product.description}</p>
          {product.price_points &&
            product.price_points.length > 0 &&
            (product.price_points.length === 1 ? (
              <p className='single-price'>
                <hr />
                <strong>Pris:</strong> {product.price_points[0]} kr
              </p>
            ) : (
              <fieldset className='price-section'>
                <legend>
                  <hr />
                  Vælg din pris
                </legend>
                <div className='price-buttons'>
                  {product.price_points.map((price) => (
                    <button
                      key={price}
                      className={`price-btn ${
                        selectedPrice === price ? "active" : ""
                      }`}
                      onClick={() => setSelectedPrice(price)}
                    >
                      {price}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          {product.multiplePurchase && (
            <div className='quantity-section'>
              <label htmlFor='quantity'>Mængde:</label>
              <div className='quantity-control'>
                <button
                  type='button'
                  className='qty-btn'
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  −
                </button>
                <input
                  id='quantity'
                  type='number'
                  min='1'
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className='qty-input'
                />
                <button
                  type='button'
                  className='qty-btn'
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

        <div className='notes'>
          <label htmlFor='customer-notes'>
            Informerende ønsker til produktet:
          </label>
          <textarea
            id='customer-notes'
            value={customerNotes}
            onChange={(e) => setCustomerNotes(e.target.value)}
            placeholder='Skriv dine ønsker her...'
          />
        </div>

        {isShowingSuccess && (
          <p className='success-message'>
            {product.name} er blevet tilføjet til kurven
          </p>
        )}
        <div className='button-group'>
          <button className='progress-btn' onClick={handleBuyNow}>
            Køb nu
          </button>
          <button
            className='progress-btn'
            onClick={handleAddToCart}
            disabled={isAddedToCart}
          >
            {isAddedToCart ? "✓" : "Tilføj til kurv"}
          </button>
        </div>
      </section>

      <Garentee />

      <style jsx>{`
        .btn-ghost {
          position: fixed;
          top: 7rem;
          left: 2rem;
          z-index: 100;
          background: ${errorColors.errorBackground};
          border: 2px solid ${errorColors.errorBackground};
          font-weight: 700;
          padding: 0.5rem 1.2rem;
          margin-bottom: 0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          cursor: pointer;
          border-radius: 500px;
          transition: all 250ms ease;
        }
        .btn-ghost:hover {
          background: ${errorColors.errorHover};
          border-color: ${errorColors.errorHover};
          color: #000;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
          transform: translateY(2px) scale(1.05);
        }
        @media (max-width: 720px) {
          .btn-ghost {
            top: 6rem;
            left: 1rem;
          }
        }

        .back-icon {
          font-size: 1.1rem;
          line-height: 1;
          margin-right: 0.15rem;
        }

        .product-detail {
          padding: 3rem 7vw;
          background: ${backgroundColors.MidBackground};
          display: grid;
          grid-template-columns: 2fr 3fr;
          gap: 1rem 3rem;
          transition: padding 0.3s ease;
        }

        .media {
          grid-column: 1;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          grid-row: 1 / span 2;
        }
        #informational-section {
          grid-column: 2;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          justify-content: space-between;
          background: ${backgroundColors.LightBackground};
          padding: 1.5rem;
          border-radius: 0.3rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }
        .notes {
          grid-column: 2;
          display: flex;
          margin: auto 0;
          flex-direction: column;
          gap: 0.25rem;
        }

        .product-image {
          position: relative;
          border-radius: 0.8rem;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }

        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        .thumbs {
          display: flex;
          gap: 0.5rem;
          list-style: none;
          flex-wrap: nowrap;
          justify-content: space-evenly;
        }
        .thumb {
          border: 2px solid transparent;
          border-radius: 0.4rem;
          overflow: hidden;
          cursor: pointer;
          width: auto;
          transition: 250ms ease;
          max-height: 3.5rem;
          aspect-ratio: 4 / 3;
        }
        .thumb.active {
          border-color: ${interactable.btn_hover};
        }
        .thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        h1 {
          font-size: 3rem;
          font-weight: 500;
          margin: 0;
        }
        hr {
          border: 2px solid ${decorationColors.DarkDecoration};
          width: 100%;
          border-radius: 0.5rem;
          opacity: 0.4;
        }

        .description {
          font-size: 1rem;
          line-height: 1.6;
          margin: 0;
        }

        .single-price {
          font-size: 1.5rem;
          margin: 0;
        }

        .single-price strong {
          font-weight: 600;
        }

        .price-section {
          margin: 0;
          padding: 0;
          border: none;
          width: 100%;
        }

        .price-section legend {
          width: 100%;
          margin: 0 0 0.5rem 0;
          font-size: 1.1rem;
          font-weight: 600;
          padding: 0;
        }
        .price-buttons {
          display: flex;
          flex-wrap: nowrap;
          flex-direction: row;
        }
        .price-btn {
          width: 100%;
          padding: 1rem;
          border: 2px solid ${interactable.btn_main};
          background-color: ${interactable.btn_main};
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 1rem;
        }

        .price-btn:first-child {
          border-radius: 0.6rem 0 0 0.6rem;
        }

        .price-btn:last-child {
          border-radius: 0 0.6rem 0.6rem 0;
        }

        .price-btn:hover:not(.active) {
          background-color: #c977f0;
          border-color: #c977f0;
        }

        .price-btn.active {
          background-color: ${interactable.btn_hover};
          border-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }

        label[for="customer-notes"] {
          font-size: 1rem;
          font-weight: 600;
          color: #333;
          margin: 0;
        }

        textarea {
          padding: 1rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.6rem;
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
          min-height: 150px;
          transition: 0.3s ease;
          margin: 0;
        }

        textarea:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
        }

        .quantity-section {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 1rem;
        }

        .quantity-section label {
          font-weight: 600;
          margin: 0;
        }

        .quantity-control {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: white;
          border: 2px solid ${interactable.btn_main};
          border-radius: 500px;
          width: fit-content;
        }

        .qty-btn {
          background: ${interactable.btn_main};
          border: none;
          padding: 0.5rem 1rem;
          transform: scale(1.05);
          cursor: pointer;
          font-size: 1.3rem;
          font-weight: 600;
          color: ${text.altTextColors};
          transition: all 250ms ease;
          border-radius: 5000px;
        }

        .qty-btn:hover {
          background: ${interactable.btn_hover};
          transform: scale(1.15);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .qty-input {
          width: 60px;
          text-align: center;
          border: none;
          font-size: 1.5rem;
          font-weight: 600;
          background: transparent;
          padding: 0;
        }

        .qty-input:focus {
          outline: none;
          margin: 0;
          padding: 0;
          border: none;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .tilkøb-section {
          border: none;
          padding: 0;
          margin: 0;
          width: 100%;
        }
        .tilkøb-section legend {
          font-weight: 600;
          font-size: 1.25rem;
        }

        .tilkøb-item {
          cursor: pointer;
          display: flex;
          flex-direction: row;
          align-items: center;
          background-color: ${backgroundColors.actuallyWhite};
          border-radius: 0.6rem;
          padding-right: 1.5rem;
          border: 2px solid ${interactable.btn_main};
          transition: 300ms ease;
        }

        .tilkøb-item:hover {
          background-color: ${backgroundColors.whiteBackground};
          border: 2px solid ${interactable.btn_hover};
        }
        .tilkøb-item:has(input:checked) {
          background-color: ${interactable.btn_main};
          border: 2px solid ${interactable.btn_hover};
        }

        .tilkøb-item img {
          height: 100%;
          max-height: 6rem;
          border-radius: 0.4rem 0 0 0.4rem;
          aspect-ratio: 4 / 3;
          object-fit: cover;
          object-position: center;
          margin-right: 1rem;
        }
        .tilkøb-item .addon-info {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          width: 100%;
        }
        .tilkøb-item input {
          margin-left: 1rem;
          width: 2rem;
          height: 2rem;
        }
        .button-group {
          grid-column: 1 / span 2;
          width: 100%;
          display: flex;
          flex-wrap: nowrap;
          flex-direction: row;
          gap: 2rem;
          justify-content: center;
          margin-top: 1rem;
        }

        .success-message {
          grid-column: 1 / span 2;
          width: 50%;
          text-align: center;
          background: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
          padding: 1rem 2rem;
          border-radius: 0.75rem;
          font-weight: 600;
          margin: 0.5rem 0 0 0;
          margin: 0 auto;
          font-size: 1rem;
          max-height: 50vh;
          overflow: hidden;
          height: fit-content;
          animation: appearIn 250ms ease-in-out;
        }
        @keyframes appearIn {
          0% {
            max-height: 0;
            padding: 0;
          }
          100% {
            max-height: 50vh;
            padding: 1rem 2rem;
          }
        }
        .button-group .progress-btn {
          padding: 1rem 2rem;
          border-radius: 0.75rem;
          border: none;
          background: ${interactable.btn_main};
          color: ${text.textColors};
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: all 250ms ease;
        }
        .button-group .progress-btn:hover:not(:disabled) {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
          transform: translateY(-2px) scale(1.05);
        }
        .button-group .progress-btn:disabled {
          background: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
          cursor: not-allowed;
          box-shadow: none;
          opacity: 0.9;
        }

        /* Tablet: 641px - 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          .product-detail {
            grid-template-columns: 1fr 1fr;
          }
          .media {
            grid-row: 1;
          }
          .notes {
            grid-column: 1 / span 2;
            width: 80%;
            margin: 0 auto;
          }
          .success-message {
            width: 80%;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          .product-detail {
            grid-template-columns: 1fr;
          }
          .media {
            grid-column: 1;
          }
          #informational-section {
            grid-column: 1;
          }
          .notes {
            grid-column: 1;
            width: 100%;
            margin: 0 auto;
          }
          .button-group {
            grid-column: 1;
          }
          .success-message {
            grid-column: 1 / span 1;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
