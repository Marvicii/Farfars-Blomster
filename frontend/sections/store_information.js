import {
  backgroundColors,
  interactable,
  text,
} from "../assets/styles/variables";
import { useEffect, useState } from "react";
import Image from "next/image";
import storeInformationImg from "../assets/images/store_information.jpg";
import { API_BASE_URL } from "../services/api";

export default function StoreInformation() {
  const [storeInfo, setStoreInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (typeof window === "undefined") return;

    // Poll for sessionStorage data from _app.js (max 5 seconds)
    const timeout = setInterval(() => {
      try {
        const cached = sessionStorage.getItem("storeInformation");
        if (cached && cached !== "undefined") {
          const parsed = JSON.parse(cached);
          if (isMounted) {
            setStoreInfo(parsed || {});
            setLoading(false);
            clearInterval(timeout);
          }
        }
      } catch (err) {
        console.warn("Ignoring invalid storeInformation cache", err);
      }
    }, 100);

    // Stop polling after 5 seconds
    const stopTimeout = setTimeout(() => {
      clearInterval(timeout);
      if (isMounted) setLoading(false);
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(timeout);
      clearTimeout(stopTimeout);
    };
  }, []);

  // Expose the four fields as separate consts
  const phone = storeInfo?.phone || "";
  const email = storeInfo?.email || "";
  const address = storeInfo?.address || "";
  const city = storeInfo?.city || "";
  const postalCode = storeInfo?.postal_code || storeInfo?.postalCode || "";
  const openingHours =
    storeInfo?.opening_hours || storeInfo?.openingHours || "";
  const dayOrder = [
    "mandag",
    "tirsdag",
    "onsdag",
    "torsdag",
    "fredag",
    "lørdag",
    "søndag",
  ];

  const store_image_url = storeInfo?.store_image_url
    ? `${API_BASE_URL}${storeInfo.store_image_url}`
    : null;

  const cap = (s) =>
    typeof s === "string" ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const fmt = (v) => (Array.isArray(v) ? v.join(", ") : v);

  return (
    <>
      <section id='storeInformation'>
        <div id='openingHours'>
          <h3>Åbningstider:</h3>
          {openingHours && typeof openingHours === "object" ? (
            <ul>
              {dayOrder
                .filter((d) => openingHours?.[d])
                .map((d) => (
                  <li key={d}>
                    {cap(d)}: {fmt(openingHours[d])}
                  </li>
                ))}
            </ul>
          ) : (
            <p>{openingHours || "Henter åbningstider..."}</p>
          )}
          <img src={store_image_url} alt='billede af butikkens facade' />
        </div>
        <div id='contactInfo'>
          <ul>
            <li>
              <span className='material-symbols-outlined'>phone</span>
              <a href={`tel:${phone}`}>
                <b>Telefon:</b> <br /> {phone || "—"}
              </a>
            </li>
            <li>
              <span className='material-symbols-outlined'>email</span>
              <a href={`mailto:${email}`}>
                <b>Email:</b> <br />
                {email || "—"}
              </a>
            </li>
            <li>
              <span className='material-symbols-outlined'>location_on</span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  address
                )}`}
                target='_blank'
                rel='noopener noreferrer'
              >
                <b>Adresse:</b>
                <br />
                {address || "—"}
                <br />
                {postalCode} {city}
              </a>
            </li>
          </ul>
          <Image
            src={storeInformationImg}
            alt='grøn plante tæt på'
            loading='lazy'
          />
        </div>
      </section>

      <style jsx global>{`
        #storeInformation {
          background-color: #e8e8e8;
        }
      `}</style>
      <style jsx>{`
        #storeInformation {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }
        #openingHours {
          position: relative;
          width: 100%;
          min-height: fit-content;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 1.3rem;
          overflow: hidden;
          z-index: 2;
        }
        #openingHours ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          padding: 0;
          position: relative;
          z-index: 2;
        }
        #openingHours h3 {
          font-size: ${text.headingtext};
          position: relative;
          z-index: 2;
        }
        #openingHours img {
          filter: blur(0.25rem) opacity(0.4) grayscale(50%);
          z-index: 0;
        }
        #contactInfo {
          position: relative;
          width: 100%;
          min-height: fit-content;
          height: 100%;
          justify-content: center;
          align-items: center;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          z-index: 2;
        }

        #contactInfo img,
        #openingHours img {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 0;
          transform: scale(1.1);
          opacity: 0.7;
        }
        #contactInfo img {
          filter: opacity(0.85) blur(0.1rem);
        }

        #contactInfo ul {
          background-color: ${backgroundColors.whiteBackground};
          margin: 5rem 7rem 5rem 5rem;
          height: fit-content;
          width: fit-content;
          border-radius: 0.5rem;
          padding: 3rem 5rem;
          box-sizing: border-box;
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        #contactInfo ul li {
          list-style: none;
          display: inline-flex;
          flex-direction: row;
          align-items: center;
          gap: 1rem;
          font-size: 1.1rem;
          font-weight: 500;
        }
        #contactInfo ul li span {
          font-size: 3.5rem;
        }
        #contactInfo ul li a {
          text-decoration: none;
          transition: 0.3s ease;
        }
        #contactInfo ul li a:hover {
          text-decoration: none;
          color: ${interactable.btn_hover};
          transform: scale(1.05);
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #storeInformation {
            grid-template-columns: 1fr 1fr;
          }
          #contactInfo ul {
            padding: 2rem 1rem;
            margin: 3rem 2rem 3rem 2rem;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #storeInformation {
            grid-template-columns: 1fr;
          }
          #contactInfo ul {
            padding: 2rem 1rem;
            margin: 3rem 2rem 3rem 2rem;
          }
          #contactInfo ul li span {
            font-size: 2.5rem;
          }
          #openingHours {
            padding: 2rem 0;
          }
        }
      `}</style>
    </>
  );
}
