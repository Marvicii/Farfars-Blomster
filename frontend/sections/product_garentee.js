import {
  decorationColors,
  backgroundColors,
  text,
} from "../assets/styles/variables";

export default function Garentee() {
  const guaranteeItems = [
    {
      id: 1,
      title: "Fri levering",
      description:
        "Vi levere buketter, blomster, ect gratis inden for hele Ringsted kommune.",
      icon: "local_shipping",
    },
    {
      id: 2,
      title: "Produkt garenti",
      description:
        "skulle vi have udsolgt at et produkt, bliver det erstattet med noget ligende, men altid med en værdi, større end det der blev bestilt.",
      icon: "local_florist",
    },
    {
      id: 3,
      title: "Friske blomster",
      description:
        "Vores blomster fra Holland bliver leveret til os i hast, hvilket gør vi altid har friske blomster at give.",
      icon: "potted_plant",
    },
  ];

  return (
    <>
      <section id='product_garentee'>
        <svg
          id='garentee_decoration'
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
          id='garentee_decoration_mobile'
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
        {guaranteeItems.map((item) => (
          <div key={item.id} className='guarantee_point'>
            <span className='material-symbols-outlined'>{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        ))}
      </section>

      <style jsx>{`
        #product_garentee {
          background-color: ${backgroundColors.LightBackground};
          padding: 2rem;
          display: flex;
          justify-content: space-around;
          align-items: center;
          text-align: center;
          flex-wrap: nowrap;
          gap: 2rem;
          height: fit-content;
          width: 100%;
          flex-direction: row;
          overflow: hidden;
          position: relative;
        }
        #garentee_decoration {
          width: 100%;
          height: auto;
          position: absolute;
          opacity: 0.5;
          z-index: 0;
          left: 0;
          top: 0;
          transform: translateY(-25%);
        }
        #garentee_decoration_mobile {
          display: none;
          position: absolute;
          z-index: 0;
          right: 0;
          top: 0;
        }
        .guarantee_point {
          width: 25vw;
          z-index: 1;
        }
        h3 {
          font-size: ${text.subheadingtext};
        }
        .material-symbols-outlined {
          font-size: 5rem;
          color: ${decorationColors.DarkDecoration};
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          .guarantee_point {
            width: 28vw;
          }
          #garentee_decoration {
            transform: translateY(-15%);
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #product_garentee {
            flex-direction: column;
          }
          #garentee_decoration {
            display: none;
          }
          #garentee_decoration_mobile {
            display: block;
            right: 0;
            width: auto;
            margin: auto;
            height: 105%;
            transform: scale(1.25) translateY(-5%);
            top: 0;
          }
          .guarantee_point {
            width: 50vw;
          }
        }
      `}</style>
    </>
  );
}
