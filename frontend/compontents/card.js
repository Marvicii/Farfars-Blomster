import Link from "next/link";
import {
  interactable,
  text,
  backgroundColors,
} from "../assets/styles/variables";
import Button from "./button.js";

export default function Card({
  type,
  title,
  mainText,
  price,
  imageHref,
  id,
  isAdmin,
  href,
  ...props
}) {
  if (type === "introduction") {
    return (
      <>
        <div className='introCardContainer'>
          {imageHref && <img src={imageHref} alt={title} />}
          <h3>{title}</h3>
          <p>{mainText}</p>
          <Button btnText={title} href={href || "/products"} {...props} />
        </div>
        <style jsx>{`
          .introCardContainer {
            display: flex;
            flex-wrap: nowrap;
            justify-content: space-between;
            flex-direction: column;
            z-index: 2;
            position: relative;
            background: ${backgroundColors.LightBackground};
            height: 100%;
            box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.2);
            border-radius: 0.35rem;
            overflow: hidden;
            gap: 0.75rem;
            padding-bottom: 1rem;
          }
          .introCardContainer img {
            width: 100%;
            height: 20vh;
            object-fit: cover;
            object-position: center;
          }
          .introCardContainer h3 {
            width: 80%;
            margin: 0 auto;
            flex-shrink: 0;
          }
          .introCardContainer p {
            width: 80%;
            margin: 0 auto;
            flex-grow: 1;
          }

          .introCardContainer .btn {
            display: block;
            width: fit-content;
            margin: 0 auto 1rem auto;
            padding: 0.5rem 1rem;
            border-radius: 5rem;
            background: ${interactable.btn_main};
            font-weight: 600;
            text-decoration: none;
            transition: all 0.3s ease;
            color: ${text.textColors};
            text-align: center;
            margin: 0 auto;
          }
          .introCardContainer .btn:hover {
            background: ${interactable.btn_hover};
            color: ${text.altTextColors};
            transform: translateY(-0.1rem);
            box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          }

          @media (max-width: 640px) {
            .introCardContainer .btn {
              padding: 0.4rem 0.8rem;
            }
          }
        `}</style>
      </>
    );
  } else if (type === "productCard") {
    const buttonText = isAdmin ? "Rediger produkt" : "Se mere";
    const buttonHref = isAdmin ? `/product/edit/${id}` : `/product/${id}`;

    return (
      <>
        <div className='cardContainer'>
          {imageHref && <img src={imageHref} alt={title} />}
          <h4>{title}</h4>
          {price && <p>{price}</p>}
          <Button btnText={buttonText} href={buttonHref} {...props} />
        </div>
        <style jsx>{`
          .cardContainer {
            display: flex;
            justify-content: space-evenly;
            flex-direction: column;
            z-index: 2;
            position: relative;
            background: ${backgroundColors.LightBackground};
            height: 100%;
            min-height: fit-content;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            gap: 0.75rem;
            border-radius: 1rem;
            overflow: hidden;
          }
          .cardContainer img {
            width: 100%;
            height: auto;
            max-height: 25vh;
            object-fit: cover;
            object-position: center;
          }
          .cardContainer h4,
          .cardContainer p {
            width: 80%;
            margin: 0 auto;
          }

          .cardContainer .btn {
            display: block;
            width: fit-content;
            margin: 0 auto 1rem auto;
            padding: 0.5rem 1rem;
            border-radius: 5rem;
            background: ${interactable.btn_main};
            font-weight: 600;
            text-decoration: none;
            transition: all 0.3s ease;
            color: ${text.textColors};
            text-align: center;
          }
          .btn:hover {
            background: ${interactable.btn_hover};
            color: ${text.altTextColors};
            transform: translateY(-0.1rem);
            box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          }

          @media (max-width: 640px) {
            .cardContainer .btn {
              padding: 0.4rem 0.8rem;
            }
          }
        `}</style>
      </>
    );
  }
}
