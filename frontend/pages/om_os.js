import { useState, useEffect } from "react";
import StoreInformation from "../sections/store_information";
import farfar from "../assets/images/farfar_org.jpg";
import Image from "next/image";
import FacebookDisplay from "../sections/facebook_display";
import {
  text,
  decorationColors,
  backgroundColors,
  interactable,
} from "../assets/styles/variables";

export default function omOs() {
  const [years, setYears] = useState(0);
  const [hasMultipleSocialMedia, setHasMultipleSocialMedia] = useState(false);
  const [socialMediaUrls, setSocialMediaUrls] = useState([]);

  useEffect(() => {
    setYears(new Date().getFullYear() - 2011);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const multiSocialMedia = sessionStorage.getItem("multi-socialmedia");
      const hasMultiple =
        multiSocialMedia !== null && multiSocialMedia !== "null";
      setHasMultipleSocialMedia(hasMultiple);

      if (hasMultiple) {
        const socialMediaData = sessionStorage.getItem("socialMedias");
        if (socialMediaData) {
          try {
            const parsed = JSON.parse(socialMediaData);
            const firstItem = Array.isArray(parsed) ? parsed[0] : parsed;

            // Collect URLs in priority order
            // Priority: Instagram > TikTok > Twitter > Facebook
            const urls = [];

            if (firstItem.instagram_url) urls.push(firstItem.instagram_url);
            if (firstItem.tiktok_url) urls.push(firstItem.tiktok_url);
            if (firstItem.twitter_url) urls.push(firstItem.twitter_url);
            if (firstItem.facebook_url) urls.push(firstItem.facebook_url);

            // Take top 2 URLs
            setSocialMediaUrls(urls.slice(0, 2));
          } catch (err) {
            console.error("Error parsing social media data:", err);
          }
        }
      }
    }
  }, []);

  return (
    <>
      <section id='aboutUsSection'>
        <h1>
          I de sidste {years} år har vi solgt blomster i og omkring Ringsted.
        </h1>
        <p>
          Farfars Blomster er en Ringsted-baseret blomsterleverandør, der siden
          2011 har arbejdet med levering af friske blomster til både private,
          offentlige institutioner og erhvervskunder. Virksomheden håndterer et
          bredt udvalg af produkter, blandt andet buketter til hverdag og
          højtider, brudebuketter, borddekorationer samt et af områdets største
          sortimenter af kistepynt og bårebuketter. Alle blomster bindes lokalt,
          og der leveres dagligt i Ringsted og omegn.
        </p>
        <p>
          Forretningen er baseret på løbende indkøb af store mængder friske
          blomster, hvilket sikrer både høj kvalitet og konkurrencedygtige
          priser. Så vidt muligt leveres alle bestillinger som vist, og hvis en
          specifik vare er udsolgt, aftales der en erstatning af tilsvarende
          eller højere værdi. Farfars Blomster arbejder med fokus på stabilitet,
          gennemsigtighed og en pålidelig service, uanset om der er tale om
          enkeltleverancer eller større arrangementer.
        </p>
        <svg
          id='about_decoration'
          width='1440'
          height='377'
          viewBox='0 0 1440 377'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path
            d='M-31.0558 221.502C782.5 427 681.094 -20.8725 1459.5 118.5'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M-54.94 234.708C570 619 1244.5 59.5 1454.5 295.001'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M-74.5 187C729.5 219.5 568.5 -175.5 1459.5 -39'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
        </svg>
        <svg
          id='about_decoration_mobile'
          width='829'
          height='1539'
          viewBox='0 0 829 1539'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path
            d='M367.73 43.5452C162.232 857.101 610.104 755.695 470.731 1534.1'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M354.524 19.6608C-29.7688 644.601 529.731 1319.1 294.231 1529.1'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M402.231 0.100983C369.732 804.101 764.732 643.101 628.232 1534.1'
            stroke={`${decorationColors.LightSecDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
        </svg>
      </section>
      <FacebookDisplay />
      {hasMultipleSocialMedia && hasMultipleSocialMedia != "facebook-only" && (
        <section id='socialMedaiaSection'>
          <h3>Vi er også på dine sociale medier</h3>
          <p>
            Der er konkurrencer, billeder af færdige produkter og mere at finde
            på de forskellige medier.
          </p>
          <div className='socialMediaButtonsContainer'>
            {socialMediaUrls.map((url, index) => {
              const urlLower = url.toLowerCase();
              let icon = null;

              if (urlLower.includes("instagram")) {
                icon = (
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 640 640'
                    className='socialIcon'
                  >
                    <path d='M320.3 205C256.8 204.8 205.2 256.2 205 319.7C204.8 383.2 256.2 434.8 319.7 435C383.2 435.2 434.8 383.8 435 320.3C435.2 256.8 383.8 205.2 320.3 205zM319.7 245.4C360.9 245.2 394.4 278.5 394.6 319.7C394.8 360.9 361.5 394.4 320.3 394.6C279.1 394.8 245.6 361.5 245.4 320.3C245.2 279.1 278.5 245.6 319.7 245.4zM413.1 200.3C413.1 185.5 425.1 173.5 439.9 173.5C454.7 173.5 466.7 185.5 466.7 200.3C466.7 215.1 454.7 227.1 439.9 227.1C425.1 227.1 413.1 215.1 413.1 200.3zM542.8 227.5C541.1 191.6 532.9 159.8 506.6 133.6C480.4 107.4 448.6 99.2 412.7 97.4C375.7 95.3 264.8 95.3 227.8 97.4C192 99.1 160.2 107.3 133.9 133.5C107.6 159.7 99.5 191.5 97.7 227.4C95.6 264.4 95.6 375.3 97.7 412.3C99.4 448.2 107.6 480 133.9 506.2C160.2 532.4 191.9 540.6 227.8 542.4C264.8 544.5 375.7 544.5 412.7 542.4C448.6 540.7 480.4 532.5 506.6 506.2C532.8 480 541 448.2 542.8 412.3C544.9 375.3 544.9 264.5 542.8 227.5zM495 452C487.2 471.6 472.1 486.7 452.4 494.6C422.9 506.3 352.9 503.6 320.3 503.6C287.7 503.6 217.6 506.2 188.2 494.6C168.6 486.8 153.5 471.7 145.6 452C133.9 422.5 136.6 352.5 136.6 319.9C136.6 287.3 134 217.2 145.6 187.8C153.4 168.2 168.5 153.1 188.2 145.2C217.7 133.5 287.7 136.2 320.3 136.2C352.9 136.2 423 133.6 452.4 145.2C472 153 487.1 168.1 495 187.8C506.7 217.3 504 287.3 504 319.9C504 352.5 506.7 422.6 495 452z' />
                  </svg>
                );
              } else if (urlLower.includes("tiktok")) {
                icon = (
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 640 640'
                    className='socialIcon'
                  >
                    <path d='M544.5 273.9C500.5 274 457.5 260.3 421.7 234.7L421.7 413.4C421.7 446.5 411.6 478.8 392.7 506C373.8 533.2 347.1 554 316.1 565.6C285.1 577.2 251.3 579.1 219.2 570.9C187.1 562.7 158.3 545 136.5 520.1C114.7 495.2 101.2 464.1 97.5 431.2C93.8 398.3 100.4 365.1 116.1 336C131.8 306.9 156.1 283.3 185.7 268.3C215.3 253.3 248.6 247.8 281.4 252.3L281.4 342.2C266.4 337.5 250.3 337.6 235.4 342.6C220.5 347.6 207.5 357.2 198.4 369.9C189.3 382.6 184.4 398 184.5 413.8C184.6 429.6 189.7 444.8 199 457.5C208.3 470.2 221.4 479.6 236.4 484.4C251.4 489.2 267.5 489.2 282.4 484.3C297.3 479.4 310.4 469.9 319.6 457.2C328.8 444.5 333.8 429.1 333.8 413.4L333.8 64L421.8 64C421.7 71.4 422.4 78.9 423.7 86.2C426.8 102.5 433.1 118.1 442.4 131.9C451.7 145.7 463.7 157.5 477.6 166.5C497.5 179.6 520.8 186.6 544.6 186.6L544.6 274z' />
                  </svg>
                );
              } else if (urlLower.includes("twitter")) {
                icon = (
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 640 640'
                    className='socialIcon'
                  >
                    <path d='M453.2 112L523.8 112L369.6 288.2L551 528L409 528L297.7 382.6L170.5 528L99.8 528L264.7 339.5L90.8 112L236.4 112L336.9 244.9L453.2 112zM428.4 485.8L467.5 485.8L215.1 152L173.1 152L428.4 485.8z' />
                  </svg>
                );
              } else if (urlLower.includes("facebook")) {
                icon = (
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 640 640'
                    className='socialIcon'
                  >
                    <path d='M576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 440 146.7 540.8 258.2 568.5L258.2 398.2L205.4 398.2L205.4 320L258.2 320L258.2 286.3C258.2 199.2 297.6 158.8 383.2 158.8C399.4 158.8 427.4 162 438.9 165.2L438.9 236C432.9 235.4 422.4 235 409.3 235C367.3 235 351.1 250.9 351.1 292.2L351.1 320L434.7 320L420.3 398.2L351 398.2L351 574.1C477.8 558.8 576 450.9 576 320z' />
                  </svg>
                );
              }

              return (
                <a
                  key={index}
                  href={url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='SocialMediaBtn'
                  aria-label='Besøg os på sociale medier'
                >
                  {icon}
                </a>
              );
            })}
          </div>
        </section>
      )}
      <section id='aboutFarfar'>
        <Image src={farfar} alt='billede af farfar' loading='lazy' />
        <div>
          <p>
            Farfars Blomster begyndte som et lille sideprojekt på landevejen,
            hvor friskbundne buketter blev stillet frem, så forbipasserende frit
            kunne stoppe bilen og købe blomster. Det enkle koncept fik hurtigt
            opmærksomhed, og interessen voksede i takt med efterspørgslen. Det
            førte senere til etableringen af en egentlig butik i Ringsteds
            gågade, hvor sortimentet og kapaciteten kunne udvides betydeligt.
          </p>
          <p>
            Grundlæggeren, Svend Åge, som satte projektet i gang, gik desværre
            bort i foråret 2025. Driften af Farfars Blomster er siden blevet
            videreført og fastholdt af familien bag virksomheden, som fortsat
            arbejder ud fra de samme værdier om tilgængelighed, kvalitet og
            lokalt engagement.
          </p>
        </div>
        <svg
          width='1440'
          height='422'
          viewBox='0 0 1440 422'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
          id='farfar_decoration'
        >
          <path
            d='M1471.06 248.104C657.5 478.282 758.906 -23.3793 -19.5001 132.732'
            stroke={`${decorationColors.DarkDecoration}`}
            strokeOpacity='0.5'
            strokeWidth='5'
          />
          <path
            d='M1494.94 262.895C870 693.341 195.5 66.6459 -14.4999 330.43'
            stroke={`${decorationColors.DarkDecoration}`}
            strokeOpacity='0.5'
            strokeWidth='5'
          />
          <path
            d='M1514.5 209.458C710.5 245.862 871.5 -196.577 -19.4999 -43.6838'
            stroke={`${decorationColors.DarkDecoration}`}
            strokeOpacity='0.5'
            strokeWidth='5'
          />
        </svg>
        <svg
          id='about_decoration_mobile'
          width='829'
          height='1539'
          viewBox='0 0 829 1539'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path
            d='M367.73 43.5452C162.232 857.101 610.104 755.695 470.731 1534.1'
            stroke={`${decorationColors.DarkDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M354.524 19.6608C-29.7688 644.601 529.731 1319.1 294.231 1529.1'
            stroke={`${decorationColors.DarkDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
          <path
            d='M402.231 0.100983C369.732 804.101 764.732 643.101 628.232 1534.1'
            stroke={`${decorationColors.DarkDecoration}`}
            strokeOpacity='0.79'
            strokeWidth='5'
          />
        </svg>
      </section>
      <StoreInformation />

      <style jsx>{`
        #aboutUsSection {
          position: relative;
          background-color: ${backgroundColors.LightBackground};
          display: grid;
          grid-template-columns: 1fr 1fr;
          padding: 10rem 10vw 5rem 10vw;
          width: 100%;
          overflow: hidden;
          box-sizing: border-box;
          gap: 2rem 5rem;
        }
        #about_decoration_mobile,
        #farfar_decoration_mobile {
          display: none;
        }
        #about_decoration,
        #farfar_decoration {
          position: absolute;
          z-index: 0;
          top: 0;
          left: 0;
          width: 100%;
          height: auto;
          opacity: 0.5;
        }
        #aboutUsSection h1 {
          font-size: ${text.headingtext};
          z-index: 2;
          grid-column: span 2;
          text-align: center;
        }
        #aboutUsSection p {
          z-index: 2;
        }
        #socialMedaiaSection {
          padding: 3.5rem 15vw;
          background-color: ${backgroundColors.LightBackground};
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem 2rem;
          box-sizing: border-box;
        }
        #socialMedaiaSection .socialMediaButtonsContainer {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-evenly;
          grid-column: 2;
          grid-row: 1 / span 2;
        }
        #socialMedaiaSection .SocialMediaBtn {
          width: auto;
          aspect-ratio: 1 / 1;
          height: 100%;
          padding: 1rem;
          border-radius: 5000px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: ${interactable.btn_main};
          transition: 250ms ease;
        }
        #socialMedaiaSection .SocialMediaBtn:hover {
          background-color: ${interactable.btn_hover};
          transform: translateY(-0.1rem) scale(1.05);
          color: ${text.altTextColors};
          fill: ${text.altTextColors};
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
        }

        #aboutFarfar {
          background-color: ${backgroundColors.MidBackground};
          display: grid;
          grid-template-columns: 1fr 2fr;
          padding: 5rem 12.5vw;
          position: relative;
          overflow: hidden;
          align-items: center;
          box-sizing: border-box;
        }
        #aboutFarfar img {
          width: 100%;
          height: auto;
          aspect-ratio: 1 / 1;
          object-fit: cover;
          object-position: top;
          border-radius: 0.75rem;
          padding: 1rem;
          background-color: ${backgroundColors.whiteBackground};
          z-index: 3;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        #aboutFarfar div {
          background-color: ${backgroundColors.LightBackground};
          padding: 2rem 3rem 2rem 5rem;
          border-radius: 0.5rem;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-left: -1rem;
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #aboutUsSection {
            gap: 2rem;
          }
          #socialMedaiaSection {
            padding: 3.5rem 10vw;
          }
          #socialMedaiaSection .SocialMediaBtn {
            height: 10vh;
          }
          #aboutFarfar img {
            padding: 0.5rem;
            z-index: 3;
            transform: scale(1.35);
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #aboutUsSection {
            gap: 2rem;
            grid-template-columns: 1fr;
          }
          #aboutUsSection h1 {
            grid-column: span 1;
            width: 100%;
          }
          #socialMedaiaSection {
            padding: 3.5rem 5vw;
            grid-template-columns: 1fr;
            text-align: center;
          }
          #socialMedaiaSection .socialMediaButtonsContainer {
            height: 20vw;
            grid-column: 1;
            grid-row: 3;
          }
          #about_decoration,
          #farfar_decoration {
            display: none;
          }
          #about_decoration_mobile,
          #farfar_decoration_mobile {
            display: block;
            position: absolute;
            z-index: 0;
            top: 0;
            left: 0;
            right: 0;
            height: 100%;
            width: auto;
            transform: scale(1.1);
            opacity: 0.5;
          }
          #aboutFarfar {
            grid-template-columns: 1fr;
          }

          #aboutFarfar div {
            padding: 5rem 3rem 3rem 3rem;
            margin-top: -2rem;
          }
          #aboutFarfar img {
            width: 80%;
            margin: auto;
          }
        }
      `}</style>
    </>
  );
}
