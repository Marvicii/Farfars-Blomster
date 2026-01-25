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
  const [orderSuccess, setOrderSuccess] = useState(null);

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

  // Clear cart and localStorage after success page is rendered
  useEffect(() => {
    if (orderSuccess) {
      // Use setTimeout to ensure success page renders first
      const timeout = setTimeout(() => {
        clearCart();
        localStorage.removeItem("checkoutFormData");
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [orderSuccess]);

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
    setError(null);

    // Validate payment information
    const cleanCardNumber = cardNumber.replace(/\s/g, "");

    // Card number validation - must be 16 digits
    if (cleanCardNumber.length !== 16) {
      setError("Kortnummer skal være 16 cifre");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // CVV validation - must be exactly 3 digits
    if (cvv.length !== 3) {
      setError("CVV skal være præcis 3 cifre");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setLoading(true);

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
            cardNumberLast4: cleanCardNumber.slice(-4),
            expiryDate,
          },
        }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (parseErr) {
          // Response is not JSON (likely HTML error page)
          throw new Error(
            `Server error: ${response.status} ${response.statusText}`
          );
        }
        throw new Error(errorData.error || "Failed to create order");
      }

      const data = await response.json();

      // Clear cart and saved form data, then set success state
      const orderData = {
        items: cart,
        totalPrice: totalPrice,
        customer: {
          email,
          phoneNumber,
          fornavn,
          efternavn,
        },
        delivery: isDelivery
          ? { deliveryDate, address, townName, postalCode }
          : null,
      };
      setOrderSuccess(orderData);
    } catch (err) {
      console.error("Order submission error:", err);
      setError(err.message || "Kunne ikke gennemføre bestilling");
      setLoading(false);
      // Scroll to top to show error message
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Show success page if order was submitted successfully
  if (orderSuccess) {
    return (
      <>
        <section id='success-container'>
          <div className='success-content'>
            <h1>Tak for din bestilling.</h1>
            <p>
              Vi har modtaget din ordre og vil sørge for{" "}
              {orderSuccess.delivery
                ? "den er klar til levering på den dag du har valgt"
                : "din ordre er klar til afhentning"}
              .
            </p>

            <h2>
              Ordredetaljer <hr />
            </h2>

            <h3>Produkter:</h3>
            {orderSuccess.items.map((item) => (
              <div key={item.id} className='confirmation-item'>
                <p>
                  {item.quantity > 1 && `${item.quantity} x `}
                  {item.name}
                </p>
                <span className='item-price'>
                  {(item.price * item.quantity).toFixed(2)} kr
                </span>
              </div>
            ))}
            {orderSuccess.items.flatMap((item) =>
              item.selectedAddOns
                ? item.selectedAddOns.map((addon) => (
                    <div key={addon.id} className='confirmation-addon'>
                      <p>+ {addon.name}</p>
                      <span className='addon-price'>
                        {(addon.price * item.quantity).toFixed(2)} kr
                      </span>
                    </div>
                  ))
                : []
            )}

            <h3>
              <hr />
              Kundeoplysninger:
            </h3>
            <div className='confirmation-field'>
              <span>Navn:</span>
              <span>
                {orderSuccess.customer.fornavn}{" "}
                {orderSuccess.customer.efternavn}
              </span>
            </div>
            <div className='confirmation-field'>
              <span>Email:</span>
              <span>{orderSuccess.customer.email}</span>
            </div>
            <div className='confirmation-field'>
              <span>Telefon:</span>
              <span>{orderSuccess.customer.phoneNumber}</span>
            </div>

            {orderSuccess.delivery && (
              <>
                <h3>
                  <hr />
                  Leveringsdetaljer:
                </h3>
                <div className='confirmation-field'>
                  <span>Dato:</span>
                  <span>{orderSuccess.delivery.deliveryDate}</span>
                </div>
                <div className='confirmation-field'>
                  <span>Adresse:</span>
                  <span>{orderSuccess.delivery.address}</span>
                </div>
                <div className='confirmation-field'>
                  <span>By:</span>
                  <span>{orderSuccess.delivery.townName}</span>
                </div>
                <div className='confirmation-field'>
                  <span>Postnummer:</span>
                  <span>{orderSuccess.delivery.postalCode}</span>
                </div>
              </>
            )}

            <div className='confirmation-total'>
              <span>Samlet pris:</span>
              <span className='total-price'>
                {orderSuccess.totalPrice.toFixed(2)} kr
              </span>
            </div>
          </div>

          <button
            className='btn-primary'
            onClick={() => {
              clearCart();
              localStorage.removeItem("checkoutFormData");
              router.push("/");
            }}
          >
            Tilbage til forsiden
          </button>
          <button
            className='btn-secondary'
            onClick={() => {
              clearCart();
              localStorage.removeItem("checkoutFormData");
              router.push("/products");
            }}
          >
            Se mere produkter
          </button>
        </section>

        <style jsx>{`
          #success-container {
            padding: 8rem 20vw 3rem 20vw;
            background: ${backgroundColors.radiantBackground};
            min-height: 80vh;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            align-items: center;
            justify-content: center;
          }

          .success-content {
            background: ${backgroundColors.LightBackground};
            grid-column: span 2;
            padding: 3rem;
            display: flex;
            flex-direction: column;
            gap: 1rem;
            border-radius: 1rem;
            width: 100%;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          }

          .success-content h1 {
            font-size: ${text.headingSizes};

            text-align: center;
          }
          .success-content h2 {
            font-size: ${text.subheadingtext};
            text-align: center;
          }
          .success-content h3 {
            font-size: 1.25rem;
            text-align: left;
          }
          .success-content hr {
            border: 1px solid ${decorationColors.DarkDecoration};
            margin: 0.5rem 0;
            border-radius: 500px;
          }

          .success-content p {
            text-align: center;
            font-size: 1.1rem;
          }

          .confirmation-item {
            display: flex;
            justify-content: space-between;
          }

          .confirmation-item .item-price {
            font-weight: 600;
          }

          .confirmation-addon {
            display: flex;
            justify-content: space-between;
            font-style: italic;
            font-size: 0.95rem;
            margin-top: -0.25rem;
          }

          .confirmation-addon .addon-price {
            font-weight: 500;
          }

          .confirmation-field {
            display: flex;
            justify-content: space-between;
            flex-direction: row;
          }

          .confirmation-field span:first-child {
            font-weight: 600;
            color: ${text.HeadingColor};
          }

          .confirmation-field span:last-child {
            text-align: right;
            flex: 1;
            margin-left: 1rem;
          }

          .confirmation-total {
            display: flex;
            justify-content: space-between;
            padding: 1rem 0;
            border-top: 2px solid ${decorationColors.Primary};
            margin-top: 1rem;
            font-weight: 600;
            font-size: 1.1rem;
          }

          .total-price {
            color: ${decorationColors.Primary};
          }

          .btn-primary,
          .btn-secondary {
            padding: 0.75rem 2rem;
            border: none;
            border-radius: 500px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 250ms ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            background-color: ${interactable.btn_main};
          }

          .btn-primary:hover,
          .btn-secondary:hover {
            background: ${interactable.btn_hover};
            color: ${text.altTextColors};
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
            transform: translateY(-2px) scale(1.05);
          }
        `}</style>
      </>
    );
  }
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
          }

          .empty-state p {
            font-size: 1.1rem;
            margin: 0 0 2rem 0;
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
      <section id='checkoutContainer'>
        <button onClick={() => router.push("/cart")} className='btn-ghost'>
          <span className='back-icon' aria-hidden='true'>
            &lt;
          </span>
          Tilbage til kurv
        </button>

        <h1>Checkout</h1>

        {error && <div className='error'>{error}</div>}

        {/* Order Summary */}
        <aside className='orderSummary'>
          <h2>
            Ordresamling
            <hr />
          </h2>
          <h3 className='centerHeading'>Produkter:</h3>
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
                    <h3>
                      {" "}
                      {item.quantity > 1 && `${item.quantity} x `}
                      {item.name}
                    </h3>
                    {item.quantity > 1 && (
                      <p className='price'>{item.price.toFixed(2)} kr hver</p>
                    )}
                    {item.selectedAddOns && item.selectedAddOns.length > 0 && (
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
                        <strong>Note:</strong> {item.customerNotes}
                      </p>
                    )}
                  </div>
                  <div className='itemTotal'>{lineTotal.toFixed(2)} kr</div>
                </div>
              );
            })}
          </div>
          <div className='total'>
            <h3>Total</h3>
            <span className='totalAmount'>{totalPrice.toFixed(2)} kr</span>
          </div>
          <hr />

          {/* Personal Information Confirmation */}
          <div className='personalInfoSection'>
            <h3 className='centerHeading'>Dine oplysninger</h3>
            <p className='personInfo'>
              <span className='label'>Email:</span>
              <span className='value'>{email}</span>
            </p>
            <p className='personInfo'>
              <span className='label'>Telefon:</span>
              <span className='value'>{phoneNumber}</span>
            </p>
            <p className='personInfo'>
              {" "}
              <span className='label'>Navn:</span>
              <span className='value'>
                {fornavn} {efternavn}
              </span>
            </p>
            <p className='personInfo'>
              <span className='label'>Leveringsdato:</span>
              <span className='value'>
                {new Date(deliveryDate).toLocaleDateString("da-DK")}
              </span>
            </p>
            {isDelivery && (
              <>
                <p className='personInfo'>
                  {" "}
                  <span className='label'>Adresse:</span>
                  <span className='value'>{address}</span>
                </p>
                <p className='personInfo'>
                  {" "}
                  <span className='label'>By:</span>
                  <span className='value'>
                    {townName} {postalCode}
                  </span>
                </p>
              </>
            )}
            {!isDelivery && (
              <p className='personInfo'>
                <span className='label'>Levering:</span>
                <span className='value'>Afhentning</span>
              </p>
            )}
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
          </div>
        </aside>

        {/* Checkout Form - Payment Only */}
        <form className='checkoutForm' onSubmit={handleSubmitOrder}>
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
          <button
            type='submit'
            className='btnPrimary'
            disabled={
              loading || !cardholderName || !cardNumber || !expiryDate || !cvv
            }
          >
            {loading ? "Behandler..." : "Gennemfør køb"}
          </button>
        </form>
      </section>

      <style jsx>{`
        .btn-ghost {
          position: fixed;
          top: 7rem;
          left: 2rem;
          z-index: 100;
          background: ${errorColors.errorBackground};
          border: 2px solid ${errorColors.errorBackground};
          font-weight: 700;
          padding: 0.5rem 1.2rem;
          margin-bottom: 0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          cursor: pointer;
          border-radius: 500px;
          transition: all 250ms ease;
          color: ${text.textColors};
          font-size: 0.95rem;
        }

        .btn-ghost:hover {
          background: ${errorColors.errorHover};
          border-color: ${errorColors.errorHover};
          color: ${text.textColors};
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
          transform: translateY(-2px) scale(1.05);
        }

        .back-icon {
          font-size: 1.1rem;
          line-height: 1;
          margin-right: 0.15rem;
        }

        #checkoutContainer {
          margin: 0 auto;
          padding: 10rem 7vw 2rem 7vw;
          gap: 3rem;
          display: grid;
          grid-template-columns: 2fr 1.2fr;
          background: ${backgroundColors.MidBackground};
          min-height: 80vh;
        }

        #checkoutContainer h1 {
          grid-column: 1 / span 2;
          text-align: center;
          font-size: ${text.headingSizes};
          color: ${text.textColors};
          font-weight: 600;
        }
        /* Order Summary Styles */
        .orderSummary {
          background: ${backgroundColors.LightBackground};
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          height: fit-content;
        }

        .orderSummary h2 {
          font-size: 1.5rem;
          color: ${text.textColors};
          border-bottom: 2px solid ${decorationColors.mainAccent};
          padding-bottom: 0.5rem;
        }
        .orderSummary hr {
          margin: 0.5rem 0;
          border: 1px solid ${decorationColors.DarkDecoration};
          border-radius: 1rem;
        }
        .centerHeading {
          text-align: center;
          font-size: 1.25rem;
          margin: 0;
          padding: 0;
        }

        .item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 1rem 0;
          border-bottom: 2px solid ${decorationColors.LightSecDecoration};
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

        .addonsLabel {
          margin: 0 0 0 0.25rem;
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
          font-style: italic;
          color: ${text.textColors};
          background: ${backgroundColors.MidBackground};
          padding: 0.5rem 0.75rem;
          width: 100%;
          border-radius: 0.25rem;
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

        .total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0;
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
          color: ${text.textColors};
          border-bottom: 2px solid ${text.textColors};
        }

        .personalInfoSection {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .personInfo {
          display: flex;
          justify-content: space-between;
          flex-direction: row;
          font-size: 1rem;
          color: ${text.textColors};
        }
        .personInfo .label {
          font-weight: 600;
        }

        /* Form Styles */
        .checkoutForm {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: ${backgroundColors.LightBackground};
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          position: sticky;
          top: 15vh;
          height: fit-content;
          max-height: calc(100vh - 15vh - 2rem);
          overflow-y: auto;
        }

        .formSection {
          border: none;
          padding: 0;
        }

        .formSection legend {
          font-size: 1.25rem;
          font-weight: 600;
          color: ${text.textColors};
          padding: 0 0 1rem 0;
          text-align: center;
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
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.5rem;
          font-size: 1rem;
          color: ${text.textColors};
          background: ${backgroundColors.actuallyWhite};
          transition: all 250ms ease;
        }

        .formGroup input:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 3px rgba(209, 140, 250, 0.1);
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
          width: fit-content;
          margin: 0 auto;
          padding: 1rem 2rem;
          background: ${interactable.btn_main};
          color: ${text.textColors};
          border: none;
          border-radius: 5000px;
          font-weight: 600;
          cursor: pointer;
          transition: all 250ms ease;
          margin-top: 1rem;
        }

        .editBtn:hover {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-2px) scale(1.05);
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

        .btnPrimary {
          padding: 1rem 2rem;
          border: none;
          border-radius: 500px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 250ms ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          background: ${interactable.btn_main};
          color: ${text.textColors};
          margin: 0 auto;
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
          background: ${errorColors.errorBackground};
          height: fit-content;
          grid-column: 1 / span 2;
          text-align: center;
          padding: 1rem;
          border-radius: 0.25rem;
          font-weight: 500;
          animation: fadeIn 300ms ease forwards;
          overflow: hidden;
          max-height: 100%;
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #checkoutContainer {
            padding: 10rem 5vw 2rem 5vw;
            grid-template-columns: 1fr;
          }

          #checkoutContainer h1 {
            grid-column: 1 / span 1;
          }
          .error {
            grid-column: 1 / span 1;
          }
        }
        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #checkoutContainer {
            padding: 10rem 5vw 2rem 5vw;
            grid-template-columns: 1fr;
          }

          #checkoutContainer h1 {
            grid-column: 1 / span 1;
          }
          .error {
            grid-column: 1 / span 1;
          }
        }
      `}</style>
    </>
  );
}
