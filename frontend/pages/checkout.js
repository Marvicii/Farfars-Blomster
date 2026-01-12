/**
 * Checkout Page
 *
 * Customer checkout page where:
 * - Order summary is displayed
 * - Customer enters personal and delivery details
 * - Payment information is collected
 * - Order is created after successful submission
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useCart } from "../context/CartContext";
import {
  decorationColors,
  backgroundColors,
  interactable,
  text,
  errorColors,
} from "../assets/styles/variables";

export default function Checkout() {
  const router = useRouter();
  const { cart, totalPrice, clearCart } = useCart();

  // Checkout state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Customer information
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fornavn, setFornavn] = useState("");
  const [efternavn, setEfternavn] = useState("");

  // Delivery information
  const [deliveryDate, setDeliveryDate] = useState("");
  const [isDelivery, setIsDelivery] = useState(false);
  const [address, setAddress] = useState("");
  const [townName, setTownName] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Payment information
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardholderName, setCardholderName] = useState("");

  // Load saved form data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("checkoutFormData");
    if (savedData) {
      try {
        const formData = JSON.parse(savedData);
        setEmail(formData.email || "");
        setPhoneNumber(formData.phoneNumber || "");
        setFornavn(formData.fornavn || "");
        setEfternavn(formData.efternavn || "");
        setDeliveryDate(formData.deliveryDate || "");
        setIsDelivery(formData.isDelivery || false);
        setAddress(formData.address || "");
        setTownName(formData.townName || "");
        setPostalCode(formData.postalCode || "");
        // Auto-fill cardholder name with first and last name
        const fullName = `${formData.fornavn || ""} ${
          formData.efternavn || ""
        }`.trim();
        setCardholderName(fullName);
      } catch (err) {
        console.error("Failed to load form data:", err);
      }
    }
  }, []);

  // Format card number with spaces every 4 digits
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\s/g, "");
    const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
    if (value.length <= 16) {
      setCardNumber(formatted);
    }
  };

  // Format expiry date as MM/YY
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length >= 2) {
      value = value.slice(0, 2) + "/" + value.slice(2, 4);
    }
    setExpiryDate(value);
  };

  // Only allow digits in CVV and limit to 4
  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 4) {
      setCvv(value);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Send order to backend
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cartItems: cart,
          totalPrice: totalPrice,
          customer: {
            email,
            phoneNumber,
            fornavn,
            efternavn,
          },
          delivery: {
            deliveryDate,
            isDelivery,
            address,
            townName,
            postalCode,
          },
          paymentInfo: {
            cardholderName,
            // Don't send full card details in production
            cardNumberLast4: cardNumber.slice(-4),
            expiryDate,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create order");
      }

      const data = await response.json();

      // Clear cart and saved form data, then redirect
      setTimeout(() => {
        clearCart();
        localStorage.removeItem("checkoutFormData");
        router.push("/"); // Or to an order confirmation page
      }, 1000);
    } catch (err) {
      console.error("Order submission error:", err);
      setError(err.message || "Kunne ikke gennemføre bestilling");
      setLoading(false);
    }
  };

  // Show message if cart is empty
  if (cart.length === 0) {
    return (
      <>
        <section className='cart-container'>
          <div className='empty-state'>
            <h1>Din kurv er tom</h1>
            <p>
              Der er ikke nogle produkter tilføjet til kurven,
              <br />
              derfor kan du ikke fortsætte med købet.
            </p>
            <button
              className='btn-primary'
              onClick={() => router.push("/products")}
            >
              Se vores udvalg
            </button>
          </div>
        </section>

        <style jsx>{`
          .cart-container {
            padding: 3rem 7vw;
            background: ${backgroundColors.MidBackground};
            min-height: 70vh;
            display: flex;
            align-items: center;
            flex-direction: column;
            justify-content: center;
          }

          .empty-state {
            text-align: center;
            background: ${backgroundColors.LightBackground};
            padding: 3rem;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
            border-radius: 1rem;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          }

          .empty-state h1 {
            font-size: ${text.headingSizes};
            margin: 0 0 1rem 0;
            font-weight: 600;
            margin: 0;
          }

          .empty-state p {
            font-size: 1.1rem;
            margin: 0 0 2rem 0;
            margin: 0;
          }

          .btn-primary {
            padding: 1rem 2rem;
            background: ${interactable.btn_main};
            color: ${text.textColors};
            border: none;
            border-radius: 500px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 250ms ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }

          .btn-primary:hover {
            background: ${interactable.btn_hover};
            color: ${text.altTextColors};
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
            transform: translateY(-2px) scale(1.05);
          }
        `}</style>
      </>
    );
  }

  return (
    <>
      <div className='checkoutContainer'>
        <h1>Checkout</h1>

        {error && <div className='error'>{error}</div>}

        <form className='checkoutContent' onSubmit={handleSubmitOrder}>
          {/* Order Summary */}
          <div className='orderSummary'>
            <h2>Ordresamling</h2>
            <div className='items'>
              {cart.map((item) => {
                const itemTotal = item.price * item.quantity;
                const addOnsTotal =
                  item.selectedAddOns?.reduce(
                    (sum, addon) => sum + addon.price * item.quantity,
                    0
                  ) || 0;
                const lineTotal = itemTotal + addOnsTotal;

                return (
                  <div key={item.id} className='item'>
                    <div className='itemInfo'>
                      <h3>{item.name}</h3>
                      <p className='quantity'>Antal: {item.quantity}</p>
                      <p className='price'>{item.price.toFixed(2)} kr hver</p>
                      {item.selectedAddOns &&
                        item.selectedAddOns.length > 0 && (
                          <div className='addons'>
                            <p className='addonsLabel'>Tilkøb:</p>
                            <ul>
                              {item.selectedAddOns.map((addon, idx) => (
                                <li key={idx}>
                                  {addon.name} - {addon.price.toFixed(2)} kr
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      {item.customerNotes && (
                        <p className='notes'>
                          <strong>Bemærkning:</strong> {item.customerNotes}
                        </p>
                      )}
                    </div>
                    <div className='itemTotal'>{lineTotal.toFixed(2)} kr</div>
                  </div>
                );
              })}
            </div>
            <div className='divider' />
            <div className='total'>
              <h3>Total</h3>
              <span className='totalAmount'>{totalPrice.toFixed(2)} kr</span>
            </div>
          </div>

          {/* Checkout Form */}
          <div className='checkoutForm'>
            {/* Personal Information Confirmation */}
            <fieldset className='formSection'>
              <legend>Dine oplysninger</legend>
              <div className='confirmationDisplay'>
                <div className='confirmRow'>
                  <span className='label'>Email:</span>
                  <span className='value'>{email}</span>
                </div>
                <div className='confirmRow'>
                  <span className='label'>Telefon:</span>
                  <span className='value'>{phoneNumber}</span>
                </div>
                <div className='confirmRow'>
                  <span className='label'>Navn:</span>
                  <span className='value'>
                    {fornavn} {efternavn}
                  </span>
                </div>
                <div className='confirmRow'>
                  <span className='label'>Leveringsdato:</span>
                  <span className='value'>
                    {new Date(deliveryDate).toLocaleDateString("da-DK")}
                  </span>
                </div>
                {isDelivery && (
                  <>
                    <div className='confirmRow'>
                      <span className='label'>Adresse:</span>
                      <span className='value'>{address}</span>
                    </div>
                    <div className='confirmRow'>
                      <span className='label'>By:</span>
                      <span className='value'>
                        {townName} {postalCode}
                      </span>
                    </div>
                  </>
                )}
                {!isDelivery && (
                  <div className='confirmRow'>
                    <span className='label'>Levering:</span>
                    <span className='value'>Afhentning</span>
                  </div>
                )}
              </div>
              <button
                type='button'
                className='editBtn'
                onClick={() => {
                  const formData = {
                    email,
                    phoneNumber,
                    fornavn,
                    efternavn,
                    deliveryDate,
                    isDelivery,
                    address,
                    townName,
                    postalCode,
                  };
                  localStorage.setItem(
                    "checkoutFormData",
                    JSON.stringify(formData)
                  );
                  router.push("/cart");
                }}
              >
                Rediger oplysninger
              </button>
            </fieldset>

            {/* Payment Information */}
            <fieldset className='formSection'>
              <legend>Betalingsoplysninger</legend>
              <div className='formGroup'>
                <label htmlFor='cardholderName'>Kortholders navn *</label>
                <input
                  id='cardholderName'
                  type='text'
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                  placeholder='Anders Jensen'
                  required
                />
              </div>
              <div className='formGroup'>
                <label htmlFor='cardNumber'>Kortnummer *</label>
                <input
                  id='cardNumber'
                  type='text'
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder='1234 5678 9012 3456'
                  maxLength='19'
                  required
                />
              </div>
              <div className='formRow'>
                <div className='formGroup'>
                  <label htmlFor='expiryDate'>Udløbsdato *</label>
                  <input
                    id='expiryDate'
                    type='text'
                    value={expiryDate}
                    onChange={handleExpiryChange}
                    placeholder='MM/ÅÅ'
                    maxLength='5'
                    required
                  />
                </div>
                <div className='formGroup'>
                  <label htmlFor='cvv'>CVV *</label>
                  <input
                    id='cvv'
                    type='text'
                    value={cvv}
                    onChange={handleCvvChange}
                    placeholder='123'
                    maxLength='4'
                    required
                  />
                </div>
              </div>
            </fieldset>

            {/* Action Buttons */}
            <div className='buttonGroup'>
              <button
                type='button'
                className='btnSecondary'
                onClick={() => {
                  // Save current form data before navigating back
                  const formData = {
                    email,
                    phoneNumber,
                    fornavn,
                    efternavn,
                    deliveryDate,
                    isDelivery,
                    address,
                    townName,
                    postalCode,
                  };
                  localStorage.setItem(
                    "checkoutFormData",
                    JSON.stringify(formData)
                  );
                  router.push("/cart");
                }}
              >
                Tilbage til kurv
              </button>
              <button type='submit' className='btnPrimary' disabled={loading}>
                {loading ? "Behandler..." : "Gennemfør køb"}
              </button>
            </div>
          </div>
        </form>
      </div>

      <style jsx>{`
        .checkoutContainer {
          max-width: 1400px;
          margin: 0 auto;
          padding: 3rem 7vw;
          background: ${backgroundColors.MidBackground};
          min-height: 80vh;
        }

        .checkoutContainer h1 {
          text-align: center;
          margin-bottom: 3rem;
          font-size: ${text.headingSizes};
          color: ${text.textColors};
          font-weight: 600;
        }

        .checkoutContent {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 2rem;
        }

        /* Order Summary Styles */
        .orderSummary {
          background: ${backgroundColors.LightBackground};
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          height: fit-content;
          position: sticky;
          top: 2rem;
        }

        .orderSummary h2 {
          margin: 0 0 1.5rem 0;
          font-size: 1.5rem;
          color: ${text.textColors};
          border-bottom: 2px solid ${decorationColors.mainAccent};
          padding-bottom: 1rem;
        }

        .items {
          margin-bottom: 1.5rem;
        }

        .item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 1.25rem 0;
          border-bottom: 1px solid ${decorationColors.dividerColor};
        }

        .item:last-child {
          border-bottom: none;
        }

        .itemInfo {
          flex: 1;
        }

        .itemInfo h3 {
          margin: 0 0 0.5rem 0;
          font-size: 1.1rem;
          color: ${text.textColors};
          font-weight: 600;
        }

        .quantity,
        .price {
          margin: 0.25rem 0;
          color: ${text.textColors};
          font-size: 0.9rem;
          opacity: 0.8;
        }

        .addons {
          margin-top: 0.75rem;
        }

        .addonsLabel {
          margin: 0 0 0.25rem 0;
          font-size: 0.85rem;
          color: ${text.textColors};
          font-weight: 600;
          opacity: 0.9;
        }

        .addons ul {
          margin: 0;
          padding-left: 1.25rem;
          font-size: 0.85rem;
          color: ${text.textColors};
          opacity: 0.8;
        }

        .addons li {
          margin: 0.25rem 0;
        }

        .notes {
          margin-top: 0.75rem;
          font-size: 0.85rem;
          color: ${text.textColors};
          background: ${backgroundColors.MidBackground};
          padding: 0.5rem 0.75rem;
          border-radius: 0.5rem;
          border-left: 3px solid ${interactable.btn_main};
        }

        .notes strong {
          font-weight: 600;
        }

        .itemTotal {
          font-weight: 700;
          font-size: 1.1rem;
          min-width: 100px;
          text-align: right;
          color: ${text.textColors};
        }

        .divider {
          border-top: 2px solid ${decorationColors.dividerColor};
          margin: 1.5rem 0;
        }

        .total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 0;
        }

        .total h3 {
          margin: 0;
          font-size: 1.25rem;
          color: ${text.textColors};
          font-weight: 600;
        }

        .totalAmount {
          font-size: 1.75rem;
          font-weight: 700;
          color: ${interactable.btn_main};
        }

        /* Form Styles */
        .checkoutForm {
          background: ${backgroundColors.LightBackground};
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }

        .formSection {
          border: none;
          padding: 0;
          margin: 0 0 2rem 0;
        }

        .formSection legend {
          font-size: 1.25rem;
          font-weight: 600;
          color: ${text.textColors};
          padding: 0 0 1rem 0;
          margin-bottom: 1rem;
          border-bottom: 2px solid ${decorationColors.dividerColor};
          width: 100%;
        }

        .formGroup {
          margin-bottom: 1.25rem;
        }

        .formGroup label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: ${text.textColors};
          font-size: 0.95rem;
        }

        .formGroup input[type="text"],
        .formGroup input[type="email"],
        .formGroup input[type="tel"],
        .formGroup input[type="number"] {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 2px solid ${decorationColors.dividerColor};
          border-radius: 0.5rem;
          font-size: 1rem;
          color: ${text.textColors};
          background: ${backgroundColors.DarkBackground};
          transition: all 250ms ease;
        }

        .formGroup input:focus {
          outline: none;
          border-color: ${interactable.btn_main};
          box-shadow: 0 0 0 3px rgba(209, 140, 250, 0.1);
        }

        .confirmationDisplay {
          background: ${backgroundColors.DarkBackground};
          padding: 1.5rem;
          border-radius: 0.75rem;
          margin-bottom: 1.5rem;
          border-left: 4px solid ${interactable.btn_main};
        }

        .confirmRow {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid ${decorationColors.dividerColor};
        }

        .confirmRow:last-child {
          border-bottom: none;
        }

        .confirmRow .label {
          font-weight: 600;
          color: ${text.textColors};
          font-size: 0.95rem;
        }

        .confirmRow .value {
          color: ${text.textColors};
          font-size: 0.95rem;
          text-align: right;
          flex: 1;
          margin-left: 1rem;
        }

        .editBtn {
          width: 100%;
          padding: 0.75rem 1rem;
          background: ${backgroundColors.MidBackground};
          color: ${text.textColors};
          border: 2px solid ${decorationColors.dividerColor};
          border-radius: 0.5rem;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 250ms ease;
          margin-top: 1rem;
        }

        .editBtn:hover {
          border-color: ${interactable.btn_main};
          background: ${backgroundColors.LightBackground};
          color: ${interactable.btn_main};
        }

        .dateInputWrapper {
          border: 2px solid ${interactable.btn_main};
          border-radius: 500px;
          padding: 0.5rem 1.25rem;
          background: linear-gradient(
            135deg,
            ${backgroundColors.LightBackground} 0%,
            ${backgroundColors.DarkBackground} 100%
          );
          transition: all 250ms ease;
          box-shadow: 0 4px 12px rgba(209, 140, 250, 0.15);
          display: flex;
          align-items: center;
          position: relative;
          cursor: pointer;
        }

        .dateInputWrapper:hover {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 6px 16px rgba(209, 140, 250, 0.25);
          transform: translateY(-2px);
        }

        .dateInputWrapper:focus-within {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 4px rgba(209, 140, 250, 0.2);
        }

        .dateInputWrapper input[type="date"] {
          width: 100%;
          padding: 0.65rem 0.5rem;
          border: none;
          background: transparent;
          font-size: 1rem;
          color: ${text.textColors};
          font-weight: 600;
          cursor: pointer;
        }

        .dateInputWrapper
          input[type="date"]::-webkit-calendar-picker-indicator {
          cursor: pointer;
          filter: invert(48%) sepia(79%) saturate(500%) hue-rotate(240deg)
            brightness(95%) contrast(92%);
          opacity: 0.8;
          transition: all 200ms ease;
          width: 1.5rem;
          height: 1.5rem;
        }

        .dateInputWrapper
          input[type="date"]::-webkit-calendar-picker-indicator:hover {
          opacity: 1;
          transform: scale(1.1);
        }

        .dateInputWrapper input[type="date"]:focus {
          outline: none;
        }

        .formRow {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .deliveryCheckbox {
          margin-bottom: 1.5rem;
        }

        .deliveryCheckbox label {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          border: 2px solid ${decorationColors.dividerColor};
          border-radius: 0.5rem;
          cursor: pointer;
          transition: all 250ms ease;
          background: ${backgroundColors.DarkBackground};
          width: 100%;
        }

        .deliveryCheckbox label:hover {
          border-color: ${interactable.btn_main};
          background: ${backgroundColors.MidBackground};
        }

        .deliveryCheckbox input[type="checkbox"] {
          width: 1.25rem;
          height: 1.25rem;
          cursor: pointer;
          accent-color: ${interactable.btn_main};
        }

        .deliveryCheckbox span {
          font-size: 1rem;
          font-weight: 500;
          color: ${text.textColors};
        }

        .deliveryCheckbox label:has(input:checked) {
          border-color: ${interactable.btn_main};
          background: ${interactable.btn_main};
        }

        .deliveryCheckbox label:has(input:checked) span {
          color: ${text.altTextColors};
        }

        /* Button Styles */
        .buttonGroup {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid ${decorationColors.dividerColor};
        }

        .btnSecondary,
        .btnPrimary {
          flex: 1;
          padding: 1rem 2rem;
          border: none;
          border-radius: 500px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 250ms ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .btnSecondary {
          background: ${backgroundColors.MidBackground};
          color: ${text.textColors};
          border: 2px solid ${decorationColors.dividerColor};
        }

        .btnSecondary:hover {
          background: ${backgroundColors.DarkBackground};
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }

        .btnPrimary {
          background: ${interactable.btn_main};
          color: ${text.textColors};
        }

        .btnPrimary:hover:not(:disabled) {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }

        .btnPrimary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Error Message */
        .error {
          background: ${errorColors.LightErrorBackground};
          color: ${errorColors.ErrorText};
          padding: 1rem;
          border-radius: 0.5rem;
          margin-bottom: 1.5rem;
          border-left: 4px solid ${errorColors.ErrorText};
          font-weight: 500;
        }

        /* Responsive */
        @media (max-width: 968px) {
          .checkoutContent {
            grid-template-columns: 1fr;
          }

          .orderSummary {
            position: static;
          }

          .checkoutContainer {
            padding: 2rem 4vw;
          }
        }

        @media (max-width: 600px) {
          .formRow {
            grid-template-columns: 1fr;
          }

          .buttonGroup {
            flex-direction: column;
          }

          .checkoutContainer {
            padding: 1.5rem 3vw;
          }

          .orderSummary,
          .checkoutForm {
            padding: 1.5rem;
          }
        }
      `}</style>
    </>
  );
}
