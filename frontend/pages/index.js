import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Button from "../compontents/button";
import Garentee from "../sections/product_garentee";
import Card from "../compontents/card";
import StoreInformation from "../sections/store_information";
import { API_BASE_URL, productsAPI } from "../services/api";
import Image from "next/image";
import alt_background from "../assets/images/background_alt.jpg";
import FacebookDisplay from "../sections/facebook_display";
import {
  backgroundColors,
  text,
  decorationColors,
  interactable,
} from "../assets/styles/variables";

export default function Home() {
  const [years, setYears] = useState(0);
  const [storeInfo, setStoreInfo] = useState(null);
  const [eventCards, setEventCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [breakpoint, setBreakpoint] = useState("desktop");
  const lastBreakpoint = useRef(null);

  // Custom card information for each event
  const eventCardInfo = {
    Bryllup: {
      title: "Det store ja.",
      event: "bryllup",
      text: "Gør jeres særlige dag endnu mere smuk med blomster, der afspejler jeres kærlighed.",
    },
    "Begravelse/Bisættelse": {
      title: "Til den der gik bort.",
      event: "begravelse/bisættelse",
      text: "Vi hjælper dig gennem den svære tid med omsorg og professionel håndtering.",
    },
    Jubilæum: {
      title: "År der skal fejres.",
      event: "jubilæum",
      text: "Mark milepæle og særlige begivenheder med flotte blomster og gaver.",
    },
    "Tak for hjælpen": {
      title: "Tak skal du have.",
      event: "tak for hjælpen",
      text: "Udtrykk din taknemmelighed med velvalgte blomster og gaver.",
    },
  };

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

  useEffect(() => {
    const loadEventCards = async () => {
      try {
        setLoadingCards(true);
        const defaultEvents = [
          "Bryllup",
          "Begravelse/Bisættelse",
          "Jubilæum",
          "Tak for hjælpen",
        ];

        const imagesData = await productsAPI.getDefaultEventImages();

        const cards = defaultEvents
          .map((event) => {
            const product = imagesData[event];
            if (product && product.thumbnail_url) {
              return {
                event,
                imageUrl: `${API_BASE_URL}${product.thumbnail_url}`,
                productId: product.id,
              };
            }
            return null;
          })
          .filter(Boolean);

        setEventCards(cards);
      } catch (err) {
        console.error("Failed to load event cards:", err);
      } finally {
        setLoadingCards(false);
      }
    };

    loadEventCards();
  }, []);

  // Reset carousel position when changing breakpoint
  useEffect(() => {
    if (typeof window === "undefined") return;

    const getBreakpoint = () => {
      const w = window.innerWidth;
      if (w >= 1008) return "desktop";
      if (w >= 641) return "tablet";
      return "mobile";
    };

    const handleResize = () => {
      const bp = getBreakpoint();
      if (lastBreakpoint.current !== bp) {
        lastBreakpoint.current = bp;
        setBreakpoint(bp);
        setCurrentSlide(0);
      }
    };

    const initial = getBreakpoint();
    lastBreakpoint.current = initial;
    setBreakpoint(initial);
    setCurrentSlide(0);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const store_image_url = storeInfo?.store_image_url
    ? `${API_BASE_URL}${storeInfo.store_image_url}`
    : "/path/to/image.jpg";

  const visibleCards = breakpoint === "mobile" ? 1 : 2;
  const maxSlide = Math.max(0, eventCards.length - visibleCards);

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
        <Image
          id='introductionBgImage'
          src={alt_background}
          alt='grøn plante tæt på'
          loading='lazy'
        />
      </section>
      <section id='productIntroduction'>
        <div id='productIntroText'>
          <h2>
            Vi har noget til enhver anledning – om det er blomster, gaver eller
            bare en smuk plante.
          </h2>
          <p>
            Der findes utallige grunde til at give blomster, og med vores brede
            udvalg kan du altid finde det perfekte match til enhver begivenhed.
          </p>
        </div>
        <div id='productIntroCardsWrapper'>
          <button
            className='carousel-btn prev'
            onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
            aria-label='Previous'
            disabled={currentSlide === 0}
          >
            ‹
          </button>
          <div id='productIntroCards'>
            <div
              className='cards-track'
              style={{
                transform: `translateX(calc(-1 * var(--card-step) * ${currentSlide}))`,
              }}
            >
              {!loadingCards &&
                eventCards.map((card, index) => {
                  const cardInfo = eventCardInfo[card.event];
                  return (
                    <Card
                      key={card.event}
                      type='introduction'
                      title={cardInfo?.title || card.event}
                      mainText={
                        cardInfo?.text ||
                        `Se vores udvalg af blomster til ${card.event.toLowerCase()}`
                      }
                      imageHref={card.imageUrl}
                      event={cardInfo?.event || card.event}
                      href={`/products?events=${encodeURIComponent(
                        card.event
                      )}`}
                    />
                  );
                })}
            </div>
          </div>
          <button
            className='carousel-btn next'
            onClick={() =>
              setCurrentSlide((prev) => Math.min(maxSlide, prev + 1))
            }
            aria-label='Next'
            disabled={currentSlide === maxSlide}
          >
            ›
          </button>
        </div>
        <div id='productIntroEndText'>
          <p>
            ...eller er der noget helt andet du leder efter, kan du se hele
            vores udvalg.
          </p>
          <Button btnText='Se hele vores udvalg' href='/products' />
        </div>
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
      </section>
      <Garentee />
      <FacebookDisplay />
      <StoreInformation />
      <style jsx>{`
        #introduction {
          display: grid;
          position: relative;
          grid-template-columns: 3fr 2fr;
          padding: 4.5rem 0 0 0;
          background: rgba(255, 255, 255, 0.7);
        }
        #introductionBgImage {
          position: absolute;
          top: 0;
          right: 0;
          width: 50%;
          z-index: -1;
          height: 100%;
          object-fit: cover;
          object-position: center;
          filter: grayscale(50%) blur(0.2rem);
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
        #productIntroduction {
          padding: 3rem 7vw 0rem 7vw;
          background: ${backgroundColors.radiantBackground};
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          align-items: center;
          text-align: center;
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
        #productIntroText,
        #productIntroEndText {
          background-color: rgba(255, 255, 255, 0.7);
          z-index: 1;
          padding: 2rem 3rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        #productIntroText {
          width: 60%;
          border-radius: 0.5rem;
        }
        #productIntroText h2 {
          font-size: ${text.subheadingtext};
        }
        #productIntroEndText {
          width: 40%;
          border-radius: 0.5rem 0.5rem 0 0;
        }
        #productIntroEndText .btn {
          margin-bottom: 0;
        }

        #productIntroCardsWrapper {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          gap: 1rem;
          z-index: 2;
        }

        .carousel-btn {
          display: none;
          background: ${interactable.btn_main};
          border: none;
          font-size: 2rem;
          color: ${text.textColors};
          cursor: pointer;
          width: 3rem;
          height: 3rem;
          border-radius: 50%;
          transition: all 0.3s ease;
          z-index: 3;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
        }

        .carousel-btn:hover {
          background: ${interactable.btn_hover};
          transform: scale(1.1);
        }

        .carousel-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .carousel-btn:disabled:hover {
          background: ${backgroundColors.whiteBackground};
          transform: scale(1);
        }

        #productIntroCards {
          width: 100%;
          z-index: 2;
          margin-bottom: -2.25rem;
          min-height: 400px;
          overflow: hidden;
          --card-step: 25.67vw;
        }

        .cards-track {
          display: flex;
          flex-wrap: nowrap;
          flex-direction: row;
          align-items: center;
          transition: transform 0.5s ease;
          gap: 2.67%;
        }

        #productIntroCards .introCardContainer {
          flex-shrink: 0;
        }

        /* Desktop: min-width 1008px */
        @media (min-width: 1008px) {
          #productIntroCards {
            overflow: visible;
          }
          #productIntroCards .introCardContainer {
            width: 23%;
          }
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #introduction {
            grid-template-columns: 1fr 1fr;
          }
          #productIntroText {
            width: 85%;
          }
          #productIntroEndText {
            width: 75%;
          }

          .carousel-btn {
            display: flex;
          }
          #productIntroduction {
            padding: 3rem 5vw 0 5vw;
          }

          #productIntroCards .introCardContainer {
            width: 36vw;
          }
          .cards-track {
            gap: 2vw;
          }

          #productIntroCards {
            --card-step: 38vw;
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
          #productIntroduction {
            padding: 3rem 5vw 0rem 5vw;
          }
          #productIntroText {
            width: 100%;
          }
          #productIntroEndText {
            width: 100%;
          }

          .carousel-btn {
            display: flex;
            width: 2.5rem;
            height: 2.5rem;
            font-size: 1.5rem;
          }

          .cards-track {
            gap: 5vw;
          }

          #productIntroCards .introCardContainer {
            width: 68vw;
          }

          #productIntroCards {
            --card-step: 73vw;
          }
        }
      `}</style>
    </>
  );
}
