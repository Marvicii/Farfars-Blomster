import Link from "next/link";
import { interactable, text } from "../assets/styles/variables";
import Button from "./button.js";

export default function Card({
  type,
  title,
  mainText,
  price,
  imageHref,
  id,
  ...props
}) {
  if (type === "introduction") {
    return (
      <>
        <img src={imageHref} alt={title} />
        <h4>{title}</h4>
        <p>{mainText}</p>
        <Button btnText={title} href={"/vores_udvalg"} {...props} />
        <style jsx>{``}</style>
      </>
    );
  } else if (type === "productCard") {
    return (
      <>
        {imageHref && <img src={imageHref} alt={title} />}
        <h4>{title}</h4>
        <p>{mainText}</p>
        {price && <p>{price}</p>}
        <Button btnText={"Se mere"} href={`/product/${id}`} {...props} />
        <style jsx>{``}</style>
      </>
    );
  }
}
