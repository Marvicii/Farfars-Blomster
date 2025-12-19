import { backgroundColors, interactable } from "../assets/styles/variables";
import { useEffect, useState } from "react";
import Image from "next/image";
import storeInformationImg from "../assets/images/store_information.jpg";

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
              </a>
            </li>
            <Image
              src={storeInformationImg}
              alt='grøn plante tæt på'
              loading='lazy'
            />
          </ul>
        </div>
      </section>

      <style jsx>{`
        #storeInformation {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }
        #openingHours {
        }
        #contactInfo {
          position: relative;
          width: 100%;
          min-height: fit-content;
          height: 100%;
          justify-content: center;
          align-items: center;
          display: flex;
        }

        #contactInfo img {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: -1;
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
      `}</style>
    </>
  );
}
