import { useRouter } from "next/router";
import Button from "../compontents/button";
import {
  backgroundColors,
  text,
  decorationColors,
} from "../assets/styles/variables";

export default function Custom404() {
  const router = useRouter();

  return (
    <>
      <section id='notFoundContainer'>
        <div id='notFoundContent'>
          <h1>404</h1>
          <h2>Siden blev ikke fundet</h2>
          <p>
            Desværre kunne vi ikke finde siden du leder efter. Den er muligvis
            blevet flyttet eller fjernet.
          </p>

          <div id='buttonGroup'>
            <Button btnText='Tilbage til forside' href='/' />
            <Button btnText='Tilbage' onClick={() => router.back()} />
          </div>
        </div>

        <div id='notFoundImage'>
          <svg viewBox='0 0 300 300' xmlns='http://www.w3.org/2000/svg'>
            <circle cx='150' cy='150' r='140' fill={decorationColors.light} />
            <text
              x='150'
              y='180'
              fontSize='80'
              fontWeight='bold'
              textAnchor='middle'
              fill={decorationColors.primary}
            >
              404
            </text>
          </svg>
        </div>
      </section>

      <style jsx>{`
        #notFoundContainer {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          padding: 4rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
          min-height: 70vh;
        }

        #notFoundContent h1 {
          font-size: 3.5rem;
          color: ${decorationColors.primary};
          margin: 0;
          line-height: 1;
        }

        #notFoundContent h2 {
          font-size: 1.8rem;
          color: ${text.primary};
          margin: 1rem 0;
        }

        #notFoundContent p {
          font-size: 1.1rem;
          color: ${text.secondary};
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        #buttonGroup {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        #notFoundImage {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        #notFoundImage svg {
          width: 300px;
          height: 300px;
          animation: float 3s ease-in-out infinite;
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @media (max-width: 768px) {
          #notFoundContainer {
            grid-template-columns: 1fr;
            gap: 2rem;
            padding: 2rem 1rem;
            min-height: auto;
          }

          #notFoundContent h1 {
            font-size: 2.5rem;
          }

          #notFoundContent h2 {
            font-size: 1.4rem;
          }

          #notFoundImage svg {
            width: 200px;
            height: 200px;
          }

          #buttonGroup {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
}
