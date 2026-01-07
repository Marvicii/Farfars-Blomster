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
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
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
          box-shadow: 0 10px 18px rgba(0, 0, 0, 0.08);
        }
        .btn-danger {
          background: ${errorColors.errorBackground};
          color: ${text.altTextColors};
          border: 2px solid ${errorColors.errorBackground};
        }
        .btn-danger:hover {
          background: ${errorColors.errorHover};
          border-color: ${errorColors.errorHover};
          box-shadow: 0 10px 18px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}
