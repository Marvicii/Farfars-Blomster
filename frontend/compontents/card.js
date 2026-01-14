import Link from "next/link";
import {
  interactable,
  text,
  backgroundColors,
} from "../assets/styles/variables";
import Button from "./button.js";

/**
 * Card Component - Reusable card that renders different types of content
 *
 * Props:
 *   - type: "introduction" (hero cards) or "productCard" (product listings)
 *   - title: Card heading
 *   - mainText: Card description/body text
 *   - price: Product price (productCard only)
 *   - imageHref: Image URL for card image
 *   - id: Product ID (productCard only)
 *   - isAdmin: Boolean to show admin edit button (productCard only)
 *   - href: Link destination (introduction only)
 */
export default function Card({
  type,
  title,
  mainText,
  price,
  imageHref,
  id,
  isAdmin,
  href,
  event,
  ...props
}) {
  // INTRODUCTION CARD - Hero/featured content card
  if (type === "introduction") {
    return (
      <>
        <div className='introCardContainer'>
          {imageHref && <img src={imageHref} alt={title} />}
          <h3>{title}</h3>
          <p>{mainText}</p>
          <Button
            btnText={'Se "' + event + '" udvalget' || "Se mere"}
            href={href || "/products"}
            {...props}
          />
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
    // PRODUCT CARD - Product listing card with price and action button

    // Determine button text and link based on admin status
    // Admin sees "Edit" button to /product/edit/[id]
    // Customer sees "View More" button to /product/[id]
    const buttonText = isAdmin ? "Rediger produkt" : "Se mere";
    const buttonHref = isAdmin ? `/product/edit/${id}` : `/product/${id}`;

    return (
      <>
        <div className='cardContainer'>
          {/* Product Image */}
          {imageHref && <img src={imageHref} alt={title} />}

          {/* Product Name */}
          <h4>{title}</h4>

          {/* Product Price */}
          {price && <p>{price}</p>}

          {/* Action Button - changes based on user role */}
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
