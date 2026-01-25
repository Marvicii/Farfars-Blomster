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
          <span className='material-symbols-outlined'>filter_vintage</span>
        </div>
      </section>

      <style jsx>{`
        #notFoundContainer {
          display: grid;
          grid-template-columns: 1fr 1fr;
          padding: 7rem 10vw;
          gap: 4rem;
          align-items: center;
          margin: 0 auto;
          min-height: 70vh;
          background: ${backgroundColors.whiteBackground};
        }

        #notFoundContent h1 {
          font-size: 3.5rem;
          color: ${decorationColors.DarkDecoration};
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

        #notFoundImage .material-symbols-outlined {
          font-size: 20rem;
          color: ${decorationColors.DarkDecoration};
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

          #notFoundImage .material-symbols-outlined {
            font-size: 12rem;
          }

          #buttonGroup {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
}
