import Link from "next/link";
import { interactable, text } from "../assets/styles/variables";

export default function Button({ href = "/", btnText, ...props }) {
  return (
    <>
      <Link href={href} className='btn' {...props}>
        {btnText}
      </Link>
      <style jsx>{`
        .btn {
          display: inline-block;
          padding: 0.6rem 1.5rem;
          margin: 1rem auto;
          border-radius: 5rem;
          background: ${interactable.btn_main};
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
          color: ${text.textColors};
        }
        .btn:hover {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
        }
      `}</style>
    </>
  );
}
