import { useState, useEffect } from "react";
import StoreInformation from "../sections/store_information";
import farfar from "../assets/images/farfar_org.jpg";
import Image from "next/image";
import {
  text,
  decorationColors,
  backgroundColors,
} from "../assets/styles/variables";

export default function omOs() {
  const [years, setYears] = useState(0);

  useEffect(() => {
    setYears(new Date().getFullYear() - 2011);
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
            stroke-opacity='0.5'
            stroke-width='5'
          />
          <path
            d='M1494.94 262.895C870 693.341 195.5 66.6459 -14.4999 330.43'
            stroke={`${decorationColors.DarkDecoration}`}
            stroke-opacity='0.5'
            stroke-width='5'
          />
          <path
            d='M1514.5 209.458C710.5 245.862 871.5 -196.577 -19.4999 -43.6838'
            stroke={`${decorationColors.DarkDecoration}`}
            stroke-opacity='0.5'
            stroke-width='5'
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
        #aboutFarfar {
          background-color: ${backgroundColors.MidBackground};
          display: grid;
          grid-template-columns: 1fr 2fr;
          padding: 5rem 10vw;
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
