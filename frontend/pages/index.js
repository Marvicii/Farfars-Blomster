import { useMemo, useState, useEffect } from "react";
import Head from "next/head";
import Button from "../compontents/button";
import Garentee from "../sections/product_garentee";
import StoreInformation from "../sections/store_information";
import { API_BASE_URL } from "../services/api";
import { backgroundColors, text } from "../assets/styles/variables";

export default function Home() {
  const [years, setYears] = useState(0);
  const [storeInfo, setStoreInfo] = useState(null);

  useEffect(() => {
    setYears(new Date().getFullYear() - 2011);

    // Load store info from sessionStorage
    if (typeof window === "undefined") return;

    const interval = setInterval(() => {
      try {
        const cached = sessionStorage.getItem("storeInformation");
        if (cached && cached !== "undefined") {
          const parsed = JSON.parse(cached);
          setStoreInfo(parsed || {});
          clearInterval(interval);
        }
      } catch (err) {
        console.warn("Failed to load store info", err);
      }
    }, 100);

    const timeout = setTimeout(() => clearInterval(interval), 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  const store_image_url = storeInfo?.store_image_url
    ? `${API_BASE_URL}${storeInfo.store_image_url}`
    : "/path/to/image.jpg";

  return (
    <>
      <Head>
        <title>Farfars Blomster | Blomster i Ringsted</title>
        <meta
          name='description'
          content='Din lokale blomsterbutik i Ringsted med stort udvalg af buketter, planter og gaver – personlig service og levering.'
        />
        <meta property='og:type' content='website' />
        <meta property='og:title' content='Farfars Blomster' />
        <meta
          property='og:description'
          content='Stort udvalg af buketter og gaveidéer. Levering i Ringsted kommune.'
        />
        {store_image_url && (
          <meta property='og:image' content={store_image_url} />
        )}
        {process.env.NEXT_PUBLIC_SITE_URL && (
          <link rel='canonical' href={process.env.NEXT_PUBLIC_SITE_URL} />
        )}
      </Head>
      <section id='introduction'>
        <div id='ImageContainer'>
          <img
            id='storeImage'
            src={store_image_url}
            alt='Farfars Blomster'
            loading='lazy'
          />
        </div>
        <div id='introductionText'>
          <h1>Farfars Blomster</h1>
          <p>
            I de sidste {years} år har vi solgt blomster til både private,
            offentlige og erhvervskunder, i og omkring Ringsted.
          </p>
          <p>Hos os finder man et stort udvalg af buketter og gave-ideer.</p>
          <p>
            Om det er blomster til glæde eller sorg, har vi det helt store
            udvalg.
          </p>
          <p>
            Og handler det om blomster til bisættelse / begravelse, så har vi
            gratis levering i hele Ringsted kommune.
          </p>
          <Button btnText='Hvem er vi' href='/om_os' />
        </div>
      </section>

      <section>
        <div>
          <h2>
            Vi har noget til enhver anledning – om det er blomster, gaver eller
            bare en smuk plante.
          </h2>
          <p>
            Der findes utallige grunde til at give blomster, og med vores brede
            udvalg kan du altid finde det perfekte match til enhver begivenhed.
          </p>
        </div>
        <div></div>

        <div>
          <p>
            ...eller er der noget helt andet du leder efter, kan du se hele
            vores udvalg.
          </p>
          <Button btnText='Se hele vores udvalg' href='/vores_udvalg' />
        </div>
      </section>

      <Garentee />
      <StoreInformation />

      <style jsx>{`
        #introduction {
          display: grid;
          position: relative;
          grid-template-columns: 3fr 2fr;
          padding: 4.5rem 0 0 0;
          background-color: ${backgroundColors.LightBackground};
        }
        #ImageContainer {
          width: 100%;
          overflow: hidden;
          height: 100%;
          position: relative;
        }
        #introductionText {
          padding: 3rem 2rem 1rem 2rem;
          display: flex;
          width: 80%;
          margin: auto;
          flex-direction: column;
          justify-content: center;
          gap: 0.5rem;
        }
        #introductionText h1 {
          font-size: ${text.headingtext};
          text-align: center;
        }
        #storeImage {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          position: absolute;
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #introduction {
            grid-template-columns: 1fr 1fr;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #introduction {
            grid-template-columns: 1fr;
            padding: 4rem 0 0 0;
          }
          #storeImage {
            position: relative;
            height: auto;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
