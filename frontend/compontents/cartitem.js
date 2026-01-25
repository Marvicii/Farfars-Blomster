import { API_BASE_URL } from "../services/api";
import { useState } from "react";
import ConfirmModal from "./confirm_modal";
import {
  decorationColors,
  backgroundColors,
  interactable,
  text,
  errorColors,
} from "../assets/styles/variables";

// Reusable component for displaying a single cart item
// Props: item (product data), onUpdateQuantity (callback), onUpdateNotes (callback), onRemove (callback)
export default function CartItem({
  item,
  onUpdateQuantity,
  onUpdateNotes,
  onRemove,
}) {
  // State for edit mode visibility
  const [isEditOpen, setIsEditOpen] = useState(false);
  // State for edited values
  const [editedNotes, setEditedNotes] = useState(item.customerNotes || "");
  const [editedQuantity, setEditedQuantity] = useState(item.quantity);
  // State for confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Check if any changes were made
  const hasChanges = () => {
    return (
      editedNotes !== (item.customerNotes || "") ||
      editedQuantity !== item.quantity
    );
  };

  // Handle cancel with confirmation if changes exist
  const handleCancel = () => {
    if (hasChanges()) {
      setShowConfirmModal(true);
    } else {
      setIsEditOpen(false);
    }
  };

  // Handle save
  const handleSave = () => {
    // Only allow updating quantity when multiplePurchase is explicitly true
    if (item.multiplePurchase === true && editedQuantity !== item.quantity) {
      onUpdateQuantity(item.id, editedQuantity);
    }
    // Update customer notes if they changed
    if (editedNotes !== (item.customerNotes || "")) {
      onUpdateNotes(item.id, editedNotes);
    }
    // Note: customerNotes update is now persisted via onUpdateNotes callback
    setIsEditOpen(false);
  };

  return (
    <>
      <div className='cart-item'>
        {/* Product Image - renders only if image_url exists */}
        {item.image_url && (
          <div className='item-image-container'>
            <img
              src={`${API_BASE_URL}${item.image_url}`}
              alt={item.name}
              className='item-image'
            />
          </div>
        )}

        {/* Product Details Section */}
        <div className='item-details'>
          {/* Title with quantity if more than 1 */}
          <h3>
            {item.quantity > 1 && `${item.quantity} x `}
            {item.name}
          </h3>

          {/* Edit Mode */}
          {isEditOpen ? (
            <>
              {/* Quantity Control in edit mode - only show when multiplePurchase is true */}
              {item.multiplePurchase === true ? (
                <div className='edit-quantity-control'>
                  <button
                    className='qty-btn'
                    onClick={() =>
                      setEditedQuantity(Math.max(1, editedQuantity - 1))
                    }
                  >
                    <span class='material-symbols-outlined'>remove</span>
                  </button>
                  <input
                    type='number'
                    min='1'
                    value={editedQuantity}
                    onChange={(e) =>
                      setEditedQuantity(parseInt(e.target.value) || 1)
                    }
                    className='qty-input'
                  />
                  <button
                    className='qty-btn'
                    onClick={() => setEditedQuantity(editedQuantity + 1)}
                  >
                    <span class='material-symbols-outlined'>add</span>
                  </button>
                </div>
              ) : null}

              {/* Notes Textarea in edit mode */}
              <div className='edit-notes-section'>
                <label>Informerende ønsker til produktet:</label>
                <textarea
                  value={editedNotes}
                  onChange={(e) => setEditedNotes(e.target.value)}
                  placeholder='Tilføj bemærkninger...'
                  className='edit-notes-textarea'
                />
              </div>

              {/* Action Buttons in edit mode */}
              <div className='edit-action-buttons'>
                <button
                  className='action-btn cancel-btn'
                  onClick={handleCancel}
                >
                  Annuller
                </button>
                <button className='action-btn save-btn' onClick={handleSave}>
                  Gem
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Normal display mode */}
              {/* Price per unit */}
              <p className='price'>
                {item.price} kr{item.quantity > 1 && " pr. stk"}
              </p>

              {/* Customer Notes - shown in full if they exist */}
              {item.customerNotes && (
                <p className='notes'>"{item.customerNotes}"</p>
              )}

              {/* Add-ons display - show name and price when available */}
              {Array.isArray(item.selectedAddOns) &&
                item.selectedAddOns.length > 0 && (
                  <div className='addons-display'>
                    <strong>Tilkøb:</strong>
                    <ul className='addons-list'>
                      {item.selectedAddOns
                        .map((addon, idx) => {
                          if (addon && typeof addon === "object") {
                            const name = addon.name || addon.title || "Tilvalg";
                            const price =
                              typeof addon.price === "number"
                                ? addon.price
                                : addon.addon_price || 0;
                            return (
                              <li key={idx}>
                                {name}: {price} kr
                              </li>
                            );
                          }
                          // If legacy data contains only IDs, skip detailed listing
                          return null;
                        })
                        .filter(Boolean)}
                    </ul>
                  </div>
                )}

              {/* Line Total - full price for this item */}
              <p className='line-total'>
                I alt: <strong>{item.price * item.quantity} kr</strong>
              </p>
            </>
          )}
        </div>

        {/* Remove button - removes this item from cart */}
        <button className='remove-btn' onClick={() => onRemove(item.id)}>
          <span className='material-symbols-outlined'>close</span>
        </button>

        {/* Edit button - opens inline editing on the card, hidden when in edit mode */}
        {!isEditOpen && (
          <button className='edit-btn' onClick={() => setIsEditOpen(true)}>
            <span className='material-symbols-outlined'>edit</span>
          </button>
        )}
      </div>

      {/* Confirmation Modal - shows when canceling with unsaved changes */}
      <ConfirmModal
        open={showConfirmModal}
        title='Er du sikker?'
        message='Du har lavet ændringer. Er du sikker på, at du vil annullere?'
        confirmLabel='Ja, annuller ændringer'
        cancelLabel='Nej, fortsæt redigering'
        onConfirm={() => {
          setEditedNotes(item.customerNotes || "");
          setEditedQuantity(item.quantity);
          setShowConfirmModal(false);
          setIsEditOpen(false);
        }}
        onCancel={() => setShowConfirmModal(false)}
      />

      <style jsx>{`
        .cart-item {
          background: ${backgroundColors.whiteBackground};
          border-radius: 0.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          position: relative;
          display: grid;
          grid-template-columns: 10vw 1fr;
          gap: 2rem;
          height: fit-content;
          transition: all 300ms ease;
        }
        .item-image-container {
          width: 100%;
          height: 100%;
          position: relative;
          border-top-left-radius: 0.5rem;
          border-bottom-left-radius: 0.5rem;
          overflow: hidden;
        }
        .item-image {
          height: 100%;
          width: 100%;
          object-fit: cover;
          object-position: center;
        }
        .item-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 1rem 2rem 1rem 0;
        }
        .item-details h3 {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 600;
        }
        .remove-btn {
          position: absolute;
          border-radius: 5000px;
          background-color: ${errorColors.errorBackground};
          color: ${text.textColors};
          border: none;
          width: 2rem;
          height: 2rem;
          top: -0.5rem;
          right: -0.5rem;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 250ms ease;
        }
        .remove-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          background-color: ${errorColors.errorHover};
          color: ${text.altTextColors};
        }
        .remove-btn .material-symbols-outlined {
          font-size: 1.2rem;
          font-weight: 700;
        }

        /* Edit button - positioned below delete button */
        .edit-btn {
          position: absolute;
          border-radius: 5000px;
          background-color: ${interactable.btn_main};
          color: ${text.textColors};
          border: none;
          width: 2rem;
          height: 2rem;
          top: 1.8rem;
          right: -0.5rem;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 250ms ease;
        }
        .edit-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }
        .edit-btn .material-symbols-outlined {
          font-size: 1.2rem;
          font-weight: 700;
        }

        /* Inline Edit Styles */
        .edit-quantity-control {
          display: flex;
          flex-direction: row;
          gap: 0.75rem;
          width: fit-content;
          margin: 1rem 0;
          border: 2px solid ${interactable.btn_main};
          width: fit-content;
          border-radius: 50000px;
        }
        .edit-quantity-control input {
          border: none;
          text-align: center;
          width: fit-content;
          font-size: 1.2rem;
        }
        .edit-quantity-control .qty-btn {
          background-color: ${interactable.btn_main};
          color: ${text.textColors};
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          height: 100%;
          width: auto;
          aspect-ratio: 1 / 1;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: scale(1.1);
          transition: all 250ms ease;
          border-radius: 50000px;
        }
        .edit-quantity-control .qty-btn:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: scale(1.2);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }
        .edit-notes-section label {
          display: block;
          font-weight: 600;
        }
        .edit-notes-section .edit-notes-textarea {
          width: 100%;
          min-height: 100px;
          padding: 0.75rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.25rem;
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
        }
        .edit-notes-textarea:focus {
          outline: none;
          border-color: ${interactable.btn_main};
          box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.1);
        }

        .edit-action-buttons {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
        }
        .action-btn {
          padding: 0.5rem 1.5rem;
          border: none;
          border-radius: 5000px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1rem;
          transition: all 200ms ease;
        }
        .cancel-btn {
          background-color: ${errorColors.errorBackground};
          color: ${text.textColors};
        }
        .cancel-btn:hover {
          background-color: ${errorColors.errorHover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }
        .save-btn {
          background-color: ${interactable.btn_main};
          color: ${text.textColors};
        }
        .save-btn:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }

        /* informational styling */
        .price,
        .notes {
          font-style: italic;
        }
        .notes {
          text-align: right;
        }

        .addons-list {
          list-style-type: "- ";
          margin: 0 0 0 1rem;
        }
        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          .cart-item {
            width: 80%;
            grid-template-columns: 20vw 1fr;
          }
        }

        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          .cart-item {
            width: 100%;
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .item-image-container {
            width: 100%;
            border-radius: 0.5rem;
            max-height: 20vh;
          }
          .remove-btn,
          .edit-btn {
            right: 2vw;
          }
          .edit-btn {
            top: 3rem;
          }

          .item-details {
            padding: 0 1rem 1rem 1rem;
          }
        }
      `}</style>
    </>
  );
}
