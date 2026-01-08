import { useState, useEffect } from "react";
import Head from "next/head";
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
                    ? `${process.env.NEXT_PUBLIC_SITE_URL}/vores_udvalg`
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
    </>
  );
}
