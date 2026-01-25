import {
  logo,
  headerFooter,
  interactable,
  text,
} from "../assets/styles/variables";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Footer() {
  const [storeInfo, setStoreInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [socialMedias, setSocialMedias] = useState([]);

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

    // Fetch social medias
    try {
      const socialMediasData = sessionStorage.getItem("socialMedias");
      if (socialMediasData && socialMediasData !== "undefined") {
        const parsed = JSON.parse(socialMediasData);
        if (isMounted && Array.isArray(parsed)) {
          setSocialMedias(parsed.filter((url) => url)); // Filter out null/empty values
        }
      }
    } catch (err) {
      console.warn("Ignoring invalid socialMedias cache", err);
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
  const postalCode = storeInfo?.postal_code || storeInfo?.postalCode || "";
  const city = storeInfo?.city || "";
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

  // Determine which icon to show based on URL
  const getSocialMediaIcon = (url) => {
    if (!url) return null;

    const urlLower = url.toLowerCase();

    if (urlLower.includes("instagram")) {
      return (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          viewBox='0 0 640 640'
          className='socialIcon'
        >
          <path d='M320.3 205C256.8 204.8 205.2 256.2 205 319.7C204.8 383.2 256.2 434.8 319.7 435C383.2 435.2 434.8 383.8 435 320.3C435.2 256.8 383.8 205.2 320.3 205zM319.7 245.4C360.9 245.2 394.4 278.5 394.6 319.7C394.8 360.9 361.5 394.4 320.3 394.6C279.1 394.8 245.6 361.5 245.4 320.3C245.2 279.1 278.5 245.6 319.7 245.4zM413.1 200.3C413.1 185.5 425.1 173.5 439.9 173.5C454.7 173.5 466.7 185.5 466.7 200.3C466.7 215.1 454.7 227.1 439.9 227.1C425.1 227.1 413.1 215.1 413.1 200.3zM542.8 227.5C541.1 191.6 532.9 159.8 506.6 133.6C480.4 107.4 448.6 99.2 412.7 97.4C375.7 95.3 264.8 95.3 227.8 97.4C192 99.1 160.2 107.3 133.9 133.5C107.6 159.7 99.5 191.5 97.7 227.4C95.6 264.4 95.6 375.3 97.7 412.3C99.4 448.2 107.6 480 133.9 506.2C160.2 532.4 191.9 540.6 227.8 542.4C264.8 544.5 375.7 544.5 412.7 542.4C448.6 540.7 480.4 532.5 506.6 506.2C532.8 480 541 448.2 542.8 412.3C544.9 375.3 544.9 264.5 542.8 227.5zM495 452C487.2 471.6 472.1 486.7 452.4 494.6C422.9 506.3 352.9 503.6 320.3 503.6C287.7 503.6 217.6 506.2 188.2 494.6C168.6 486.8 153.5 471.7 145.6 452C133.9 422.5 136.6 352.5 136.6 319.9C136.6 287.3 134 217.2 145.6 187.8C153.4 168.2 168.5 153.1 188.2 145.2C217.7 133.5 287.7 136.2 320.3 136.2C352.9 136.2 423 133.6 452.4 145.2C472 153 487.1 168.1 495 187.8C506.7 217.3 504 287.3 504 319.9C504 352.5 506.7 422.6 495 452z' />
        </svg>
      );
    } else if (urlLower.includes("tiktok")) {
      return (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          viewBox='0 0 640 640'
          className='socialIcon'
        >
          <path d='M544.5 273.9C500.5 274 457.5 260.3 421.7 234.7L421.7 413.4C421.7 446.5 411.6 478.8 392.7 506C373.8 533.2 347.1 554 316.1 565.6C285.1 577.2 251.3 579.1 219.2 570.9C187.1 562.7 158.3 545 136.5 520.1C114.7 495.2 101.2 464.1 97.5 431.2C93.8 398.3 100.4 365.1 116.1 336C131.8 306.9 156.1 283.3 185.7 268.3C215.3 253.3 248.6 247.8 281.4 252.3L281.4 342.2C266.4 337.5 250.3 337.6 235.4 342.6C220.5 347.6 207.5 357.2 198.4 369.9C189.3 382.6 184.4 398 184.5 413.8C184.6 429.6 189.7 444.8 199 457.5C208.3 470.2 221.4 479.6 236.4 484.4C251.4 489.2 267.5 489.2 282.4 484.3C297.3 479.4 310.4 469.9 319.6 457.2C328.8 444.5 333.8 429.1 333.8 413.4L333.8 64L421.8 64C421.7 71.4 422.4 78.9 423.7 86.2C426.8 102.5 433.1 118.1 442.4 131.9C451.7 145.7 463.7 157.5 477.6 166.5C497.5 179.6 520.8 186.6 544.6 186.6L544.6 274z' />
        </svg>
      );
    } else if (urlLower.includes("twitter")) {
      return (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          viewBox='0 0 640 640'
          className='socialIcon'
        >
          <path d='M453.2 112L523.8 112L369.6 288.2L551 528L409 528L297.7 382.6L170.5 528L99.8 528L264.7 339.5L90.8 112L236.4 112L336.9 244.9L453.2 112zM428.4 485.8L467.5 485.8L215.1 152L173.1 152L428.4 485.8z' />
        </svg>
      );
    } else if (urlLower.includes("facebook")) {
      return (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          viewBox='0 0 640 640'
          className='socialIcon'
        >
          <path d='M576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 440 146.7 540.8 258.2 568.5L258.2 398.2L205.4 398.2L205.4 320L258.2 320L258.2 286.3C258.2 199.2 297.6 158.8 383.2 158.8C399.4 158.8 427.4 162 438.9 165.2L438.9 236C432.9 235.4 422.4 235 409.3 235C367.3 235 351.1 250.9 351.1 292.2L351.1 320L434.7 320L420.3 398.2L351 398.2L351 574.1C477.8 558.8 576 450.9 576 320z' />
        </svg>
      );
    }

    return null;
  };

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
                <br />
                {postalCode} {city}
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

        <div id='FooterSocialMedia'>
          <span>Følg os på sociale medier:</span>
          <div className='socialMediaIcons'>
            {socialMedias.length > 0 &&
              socialMedias.flatMap((record, idx) => {
                const urls = [
                  record.facebook_url,
                  record.instagram_url,
                  record.twitter_url,
                  record.tiktok_url,
                ].filter((url) => url);
                return urls.map((url, urlIdx) => {
                  const icon = getSocialMediaIcon(url);
                  return icon ? (
                    <a
                      key={`${idx}-${urlIdx}`}
                      href={url}
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      {icon}
                    </a>
                  ) : null;
                });
              })}
          </div>
        </div>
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
        #FooterSocialMedia {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-end;
          width: auto;
          flex-wrap: nowrap;
          margin-right: 3rem;
          gap: 2rem;
        }
        .socialMediaIcons {
          height: 100%;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          width: fit-content;
        }
        #FooterSocialMedia a {
          display: flex;
          align-items: center;
          justify-content: center;
          width: auto;
          height: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 5000px;
        }
        #FooterSocialMedia a .socialIcon {
          height: 100%;
          width: auto;
          max-width: 100%;
          position: relative;
          transform: scale(1.5);
          fill: ${interactable.btn_hover};
          transition: 250ms ease;
        }
        #FooterSocialMedia a:hover .socialIcon {
          transform: scale(1.75);
          fill: ${text.textColors};
          text-shadow: 0 0 0.5rem rgba(0, 0, 0, 0.3);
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
          #FooterSocialMedia {
            justify-content: flex-start;
            margin-right: 0;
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
          #FooterSocialMedia {
            flex-direction: column;
            align-items: center;
            justify-content: center;
            margin-right: 0;
          }
          #FooterSocialMedia a {
            height: 3rem;
          }
        }
      `}</style>
    </>
  );
}
