import Link from "next/link";
import { interactable, text } from "../assets/styles/variables";
import { Button } from "./button.js";

export default function Button({
  type,
  title,
  mainText,
  price,
  imageHref,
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
        <img src={imageHref} alt={title} />
        <h4>{title}</h4>
        <p>{mainText}</p>
        <p>{price}</p>
        <Button btnText={"Se mere"} href={`/vores_udvalg/${id}`} {...props} />
        <style jsx>{``}</style>
      </>
    );
  }
}
