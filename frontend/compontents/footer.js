import { logo, headerFooter, interactable } from "../assets/styles/variables";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Footer() {
  const [storeInfo, setStoreInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (typeof window === "undefined") return;

    // Get user from sessionStorage
    try {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        setUser(JSON.parse(cached));
      }
    } catch (err) {
      console.warn("Ignoring invalid authUser cache", err);
    }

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
      <footer>
        <svg
          width='1440'
          height='375'
          viewBox='0 0 1440 375'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
        >
          <rect
            y='-3'
            width='1440'
            height='406'
            fill={`${headerFooter.bg_color_2}`}
          />
          <path
            d='M-0.00997543 -3H1440V119.671C1383.93 100.861 1325.07 94.9207 1267.02 102.391C1182.78 113.281 1104.57 145.321 1030.05 183.031C1027.71 184.201 1025.46 185.371 1023.12 186.541C880.556 259.532 735.385 340.352 572.844 387.423C383.393 442.323 185.121 431.523 -0.0999541 372.483V-3H-0.00997543Z'
            fill={`${headerFooter.bg_color_3}`}
          />
          <path
            d='M1030.59 74.6705C899.366 156.301 763.555 239.372 608.304 289.502C420.563 350.162 220.131 344.222 34.1902 284.732C22.6701 281.042 11.3301 277.172 -0.0999756 273.122V-3H1180.71C1130.31 16.1701 1082.88 42.5403 1036.98 70.8005C1034.82 72.0605 1032.75 73.4105 1030.59 74.6705Z'
            fill={`${headerFooter.bg_color_4}`}
          />
          <path
            d='M-0.00999558 -3H991.797C885.506 74.2205 772.645 145.051 643.674 191.581C471.053 253.862 283.672 258.812 108.171 210.571C71.4505 200.491 35.1803 187.891 -0.0999742 173.041V-3H-0.00999558Z'
            fill={`${headerFooter.bg_color_3}`}
          />
          <path
            d='M182.241 136.321C139.761 126.781 98.0007 113.551 57.5004 96.9007C37.9703 88.8906 18.8001 79.9806 -0.010025 70.3505V-3H860.936C804.326 34.5303 744.205 67.3805 679.045 93.6607C521.634 157.291 347.212 173.491 182.241 136.321Z'
            fill={`${headerFooter.bg_color_2}`}
          />
          <path
            d='M256.222 62.1605C188.451 50.8204 122.211 28.7702 61.1005 -3H711.805C569.874 60.9004 409.763 87.9006 256.222 62.1605Z'
            fill={`${headerFooter.bg_color_1}`}
          />
        </svg>
        <div id='footerContactInfo'>
          <Link href={user ? "/dashboard" : "/"} id='footerLogo'>
            <p>
              Farfars
              <br />
              Blomster
            </p>
          </Link>
          <ul>
            <li className='contactItem'>
              <span className='material-symbols-outlined'>phone</span>
              <a href={`tel:${phone}`}>
                <b>Telefon:</b> <br /> {phone || "—"}
              </a>
            </li>
            <li className='contactItem'>
              <span className='material-symbols-outlined'>email</span>
              <a href={`mailto:${email}`}>
                <b>Email:</b> <br />
                {email || "—"}
              </a>
            </li>
            <li className='contactItem'>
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
          </ul>
        </div>
        {openingHours && typeof openingHours === "object" ? (
          <ul id='footerOpeningHours'>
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
      </footer>

      <style jsx>{`
        footer {
          position: relative;
          width: 100%;
          height: fit-content;
          padding: 2rem 5rem;
          box-sizing: border-box;
          overflow: hidden;
          display: grid;
          grid-template-columns: 3fr 2fr;
          box-shadow: 0 -0.25rem 1rem rgba(0, 0, 0, 0.5);
          gap: 2rem;
        }
        footer svg {
          position: absolute;
          top: 0;
          left: 0;
          min-width: 100%;
          height: auto;
          min-height: 100%;
          z-index: -1;
        }

        #footerLogo {
          position: relative;
          display: block;
          width: fit-content;
          height: fit-content;
          padding: 0.25rem 0.1rem;
          font-size: 1.5rem;
          font-weight: 700;
          background: radial-gradient(
            circle,
            ${logo.logo_innercolor},
            ${logo.logo_outtercolor}
          );
          text-decoration: none;
          text-align: center;
          line-height: 1.2;
          transition: color 0.3s ease;
          border-radius: 50%;
          outline: 2px solid ${logo.logo_textcolor};
          margin-bottom: -0.5rem;
          margin-top: 1rem;
          box-shadow: 0 0 0.5rem rgba(0, 0, 0, 0.3);
          transition: 0.3s ease-in-out;
        }
        #footerLogo p {
          font-family: ${logo.logo_fontfamily};
          font-weight: ${logo.logo_fontweight};
          font-size: ${logo.logo_fontsize};
          height: fit-content;
          color: ${logo.logo_textcolor};
          padding: 0.8rem 1.3rem;
          width: fit-content;
          z-index: 10;
          margin: 0;
          display: block;
        }
        #footerLogo:hover {
          transform: scale(1.1);
        }

        #footerContactInfo {
          display: inline-flex;
          flex-direction: row;
          gap: 3rem;
          align-items: center;
        }

        #footerContactInfo ul {
          height: fit-content;
          width: fit-content;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        #footerContactInfo ul li {
          list-style: none;
          display: inline-flex;
          flex-direction: row;
          align-items: top;
          gap: 0.5rem;
          font-weight: 500;
        }
        #footerContactInfo ul li span {
          font-size: 2rem;
          margin: auto 0;
        }
        #footerContactInfo ul li a {
          text-decoration: none;
          transition: 0.3s ease;
        }
        #footerContactInfo ul li a:hover {
          text-decoration: none;
          color: ${interactable.btn_hover};
          transform: scale(1.05);
        }

        #footerOpeningHours {
          list-style: none;
          text-align: right;
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #footerContactInfo {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.5rem;
          }
          #footerLogo {
            margin: 0 0 0 auto;
            transform: translateX(25%);
          }
          #footerLogo:hover {
            transform: scale(1.1) translateX(25%);
          }
          #footerOpeningHours {
            margin: auto 0 0 0;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          footer {
            grid-template-columns: 1fr;
            padding: 2rem;
            gap: 1.5rem;
          }
          footer svg {
            width: auto;
          }
          #footerContactInfo {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.5rem;
          }

          #footerLogo {
            margin: 0 auto;
          }

          #footerOpeningHours {
            text-align: center;
          }
        }
      `}</style>
    </>
  );
}
