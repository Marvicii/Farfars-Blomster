import { useEffect } from "react";
import {
  errorColors,
  backgroundColors,
  text,
  interactable,
} from "../assets/styles/variables";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Bekræft",
  cancelLabel = "Annuller",
  onConfirm,
  onCancel,
}) {
  // Prevent scrolling when modal is open, preserve scrollbar space
  useEffect(() => {
    if (open) {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className='modal-overlay' role='dialog' aria-modal='true'>
      <div className='modal'>
        {title && <h2>{title}</h2>}
        {message && <p>{message}</p>}
        <div className='actions'>
          <button type='button' className='btn-secondary' onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type='button' className='btn-danger' onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 99;
          padding: 1rem;
          pointer-events: auto;
        }
        .modal {
          background: ${backgroundColors.whiteBackground};
          color: ${text.textColors};
          border-radius: 0.9rem;
          padding: 1.5rem;
          max-width: 480px;
          width: 100%;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(0, 0, 0, 0.06);
          pointer-events: auto;
          position: relative;
        }
        h2 {
          margin: 0 0 0.5rem;
          font-size: 1.25rem;
        }
        p {
          margin: 0 0 1rem;
          line-height: 1.4;
        }
        .actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
        }
        button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.6rem 1.2rem;
          border-radius: 999px;
          font-weight: 700;
          border: none;
          cursor: pointer;
          transition: 200ms ease;
          font-size: 0.95rem;
        }
        .btn-secondary {
          background: ${backgroundColors.LightBackground};
          color: ${text.textColors};
          border: 2px solid ${interactable.btn_main};
        }
        .btn-secondary:hover {
          border-color: ${interactable.btn_hover};
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem);
          box-shadow: 0 10px 18px rgba(0, 0, 0, 0.08);
        }
        .btn-danger {
          background: ${errorColors.errorBackground};
          color: ${text.altTextColors};
          border: 2px solid ${errorColors.errorBackground};
        }
        .btn-danger:hover,
        .btn-danger:focus-visible {
          background: ${errorColors.errorHover} !important;
          border-color: ${errorColors.errorHover} !important;
          box-shadow: 0 10px 18px rgba(0, 0, 0, 0.1);
          transform: translateY(-0.1rem);
        }
      `}</style>
    </div>
  );
}
