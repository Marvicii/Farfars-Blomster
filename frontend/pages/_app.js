import Head from "next/head";
import "../assets/styles/globals.css";
import Header from "../compontents/header";
import Footer from "../compontents/footer";
import { useEffect, useState } from "react";
import { storeInformationAPI } from "../services/api";
import { text } from "../assets/styles/variables";
import { CartProvider } from "../context/CartContext";

export default function App({ Component, pageProps }) {
  const [storeInfo, setStoreInfo] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSocialMedia() {
      try {
        const cachedSocial = sessionStorage.getItem("socialMedias");
        if (cachedSocial && cachedSocial !== "undefined") {
          const parsed = JSON.parse(cachedSocial);
          if (isMounted) {
            determineSocialMediaType(parsed);
          }
          return;
        }

        const data = await storeInformationAPI.getSocialMedias();
        if (isMounted && data) {
          sessionStorage.setItem("socialMedias", JSON.stringify(data));
          determineSocialMediaType(data);
        }
      } catch (e) {
        console.error("fejlede ved at hente sociale medier:", e);
      }
    }

    function determineSocialMediaType(socialMediaData) {
      const socialArray = Array.isArray(socialMediaData)
        ? socialMediaData
        : [socialMediaData];
      const firstItem = socialArray[0] || {};

      const hasFacebook = !!firstItem.facebook_url;
      const hasOthers =
        firstItem.instagram_url ||
        firstItem.tiktok_url ||
        firstItem.twitter_url;

      let mediaType = null;
      if (hasFacebook && !hasOthers) {
        mediaType = "facebook-only";
      } else if (hasFacebook || hasOthers) {
        mediaType = "multiple";
      }

      sessionStorage.setItem("multi-socialmedia", mediaType || "null");
    }

    loadSocialMedia();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    try {
      const cached = sessionStorage.getItem("storeInformation");
      if (cached && cached !== "undefined") {
        const parsed = JSON.parse(cached);
        if (isMounted) setStoreInfo(parsed || {});
        return () => {
          isMounted = false;
        };
      }
    } catch (err) {
      console.warn("Ignoring invalid storeInformation cache", err);
    }

    async function loadStoreInfo() {
      try {
        const data = await storeInformationAPI.getBasic();
        const info = Array.isArray(data) ? data[0] : data;
        if (isMounted) {
          setStoreInfo(info || {});
          sessionStorage.setItem(
            "storeInformation",
            JSON.stringify(info || {})
          );
        }
      } catch (e) {
        console.error("fejlede ved at hente oplysningerne:", e);
      }
    }

    loadStoreInfo();
    return () => {
      isMounted = false;
    };
  }, []);

  const storeName = storeInfo?.store_name || "Farfars Blomster";
  const description =
    storeInfo?.description ||
    "Farfars Blomster - Din lokale blomsterbutik med friske blomster og personlig service";
  const address = storeInfo?.address || "";
  const city = storeInfo?.city || "";
  const postalCode = storeInfo?.postal_code || "";
  const country = storeInfo?.country || "Danmark";

  return (
    <CartProvider>
      <div suppressHydrationWarning>
        <Head>
          {/* Primary Meta Tags */}
          <title>{storeName}</title>
          <meta name='title' content={storeName} />
          <meta name='description' content={description} />
          <meta name='viewport' content='width=device-width, initial-scale=1' />
          <meta charSet='utf-8' />
          <meta name='language' content='Danish' />

          {/* Open Graph / Facebook */}
          <meta property='og:type' content='website' />
          <meta property='og:title' content={storeName} />
          <meta property='og:description' content={description} />
          <meta property='og:locale' content='da_DK' />

          {/* Structured Data for Local Business */}
          {storeInfo && (
            <script
              type='application/ld+json'
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "Florist",
                  name: storeName,
                  description: description,
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: address,
                    addressLocality: city,
                    postalCode: postalCode,
                    addressCountry: country,
                  },
                  ...(storeInfo.phone && { telephone: storeInfo.phone }),
                  ...(storeInfo.email && { email: storeInfo.email }),
                  ...(storeInfo.facebook_url && {
                    sameAs: [
                      storeInfo.facebook_url,
                      ...(storeInfo.instagram_url
                        ? [storeInfo.instagram_url]
                        : []),
                    ].filter(Boolean),
                  }),
                }),
              }}
            />
          )}
        </Head>
        <a href='#main-content' className='skip-link'>
          Gå til indhold
        </a>
        <Header />
        <main id='main-content'>
          <Component {...pageProps} />
        </main>
        <Footer />
        <style jsx global>{`
          h1 {
            font-size: ${text.headingtext};
            line-height: 1.2;
          }
          .skip-link {
            position: absolute;
            left: -10000px;
            top: auto;
            width: 1px;
            height: 1px;
            overflow: hidden;
          }
          .skip-link:focus {
            left: 1rem;
            top: 1rem;
            width: auto;
            height: auto;
            background: white;
            padding: 0.5rem 1rem;
            border-radius: 0.5rem;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            z-index: 1000;
          }
        `}</style>
      </div>
    </CartProvider>
  );
}
