import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useCart } from "../context/CartContext";
import CartItem from "../compontents/cartitem";
import {
  decorationColors,
  backgroundColors,
  interactable,
  text,
  errorColors,
} from "../assets/styles/variables";

// Main cart page - handles cart display, delivery options, and checkout navigation

export default function CartPage() {
  const router = useRouter();

  // Get cart state and functions from context
  const {
    cart,
    removeFromCart,
    updateQuantity,
    updateNotes,
    totalPrice,
    clearCart,
  } = useCart();

  // Delivery option states - manage delivery checkbox and form fields
  const [isDelivery, setIsDelivery] = useState(false);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fornavn, setFornavn] = useState("");
  const [efternavn, setEfternavn] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [address, setAddress] = useState("");
  const [townName, setTownName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [formError, setFormError] = useState("");
  const errorRef = useRef(null);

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
      } catch (err) {
        console.error("Failed to load form data:", err);
      }
    }
  }, []);

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhoneNumber = (phone) => {
    // Danish phone number: 8 digits, optionally with +45 prefix and spaces
    const phoneRegex = /^(\+45\s?)?[2-9]\d{7}$/;
    const cleanPhone = phone.replace(/\s/g, "");
    return phoneRegex.test(cleanPhone);
  };

  const validateName = (name) => {
    // Allow letters (including Danish), spaces, hyphens, apostrophes
    const nameRegex = /^[a-zA-ZæøåÆØÅéèêëïîôöüûùúñçÉÈÊËÏÎÔÖÜÛÙÚÑÇ\s\-']+$/;
    return name.length >= 2 && nameRegex.test(name);
  };

  // Navigate to checkout page
  const validateTownName = (town) => {
    // Danish town names: only letters, spaces, hyphens, apostrophes, min 2 chars, no digits
    const townRegex = /^[a-zA-ZæøåÆØÅéèêëïîôöüûùúñçÉÈÊËÏÎÔÖÜÛÙÚÑÇ\s\-']+$/;
    return town.length >= 2 && townRegex.test(town);
  };

  const handleCheckout = () => {
    setFormError("");
    // Validate required fields
    if (!email || !phoneNumber || !fornavn || !efternavn || !deliveryDate) {
      setFormError("Venligst udfyld alle påkrævede personlige oplysninger");
      scrollToError();
      return;
    }

    // Validate email format
    if (!validateEmail(email)) {
      setFormError("Venligst indtast en gyldig email-adresse");
      scrollToError();
      return;
    }

    // Validate phone number format
    if (!validatePhoneNumber(phoneNumber)) {
      setFormError("Venligst indtast et gyldigt dansk telefonnummer (8 cifre)");
      scrollToError();
      return;
    }

    // Validate first name
    if (!validateName(fornavn)) {
      setFormError("Venligst indtast et gyldigt fornavn (mindst 2 bogstaver)");
      scrollToError();
      return;
    }

    // Validate last name
    if (!validateName(efternavn)) {
      setFormError(
        "Venligst indtast et gyldigt efternavn (mindst 2 bogstaver)"
      );
      scrollToError();
      return;
    }

    // Validate delivery address if delivery is selected
    if (isDelivery && (!address || !townName || !postalCode)) {
      setFormError("Venligst udfyld alle leveringsadressefelt");
      scrollToError();
      return;
    }

    // Validate town name if delivery is selected
    if (isDelivery && !validateTownName(townName)) {
      setFormError("By må kun indeholde bogstaver, mellemrum og bindestreger");
      scrollToError();
      return;
    }

    // Validate postal code if delivery is selected
    if (isDelivery && !/^\d{4}$/.test(postalCode)) {
      setFormError("Venligst indtast et gyldigt 4-cifret postnummer");
      scrollToError();
      return;
    }

    // Save form data to localStorage for checkout page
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
    localStorage.setItem("checkoutFormData", JSON.stringify(formData));
    router.push("/checkout");
  };

  // Scroll smoothly to error message
  const scrollToError = () => {
    setTimeout(() => {
      if (errorRef.current) {
        const top =
          errorRef.current.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }, 50);
  };

  // Empty cart state - show message if no items in cart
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
      <section id='cart'>
        {/* Cart Summary Section - displays totals and checkout options */}
        <div id='cart-summary'>
          <h1>Din kurv</h1>
          {formError && (
            <div ref={errorRef} className='form-error-message'>
              {formError}
            </div>
          )}
          <form className='checkout-form'>
            {/* Personal Information Section */}
            <fieldset className='form-section'>
              <legend>Personlige oplysninger</legend>
              <div className='form-group'>
                <label htmlFor='email'>Email:</label>
                <input
                  id='email'
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='din@email.dk'
                  required
                />
              </div>
              <div className='form-group'>
                <label htmlFor='phoneNumber'>Telefon:</label>
                <input
                  id='phoneNumber'
                  type='tel'
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder='+45 XX XX XX XX'
                  required
                />
              </div>
              <div className='form-row'>
                <div className='form-group'>
                  <label htmlFor='fornavn'>Fornavn:</label>
                  <input
                    id='fornavn'
                    type='text'
                    value={fornavn}
                    onChange={(e) => setFornavn(e.target.value)}
                    placeholder='Anders'
                    required
                  />
                </div>
                <div className='form-group'>
                  <label htmlFor='efternavn'>Efternavn:</label>
                  <input
                    id='efternavn'
                    type='text'
                    value={efternavn}
                    onChange={(e) => setEfternavn(e.target.value)}
                    placeholder='Jensen'
                    required
                  />
                </div>
              </div>
            </fieldset>

            {/* Delivery Information Section */}
            <fieldset className='form-section'>
              <legend>Levering / Afhentning</legend>
              <div className='form-group'>
                <label htmlFor='deliveryDate'>
                  Leveringsdato / Afhentningsdato:
                </label>
                <div
                  className='date-input-wrapper'
                  onClick={() =>
                    document.getElementById("deliveryDate").showPicker?.()
                  }
                >
                  <input
                    id='deliveryDate'
                    type='date'
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={
                      new Date(Date.now() + 86400000)
                        .toISOString()
                        .split("T")[0]
                    }
                    max={
                      new Date(Date.now() + 90 * 86400000)
                        .toISOString()
                        .split("T")[0]
                    }
                    required
                  />
                </div>
              </div>
              <div className='form-group delivery-checkbox'>
                <label>
                  <input
                    id='levering'
                    type='checkbox'
                    checked={isDelivery}
                    onChange={(e) => setIsDelivery(e.target.checked)}
                  />
                  <span>Levering til adresse</span>
                </label>
              </div>

              {/* Conditional Delivery Address Fields */}
              <div className='delivery-fields-container'>
                {isDelivery && (
                  <>
                    <div className='form-group'>
                      <label htmlFor='address'>Adresse:</label>
                      <input
                        id='address'
                        type='text'
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder='Vej og nummer'
                        required={isDelivery}
                      />
                    </div>
                    <div className='form-row'>
                      <div className='form-group'>
                        <label htmlFor='townName'>By:</label>
                        <input
                          id='townName'
                          type='text'
                          value={townName}
                          onChange={(e) => setTownName(e.target.value)}
                          placeholder='Ringsted'
                          required={isDelivery}
                        />
                      </div>
                      <div className='form-group'>
                        <label htmlFor='postalCode'>Postnummer:</label>
                        <input
                          id='postalCode'
                          type='number'
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder='4100'
                          required={isDelivery}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </fieldset>
          </form>
          {/* Button Group - navigation and checkout actions */}
          <div className='button-group'>
            {/* Continue Shopping button - navigates back to products */}
            <button
              className='btn-secondary'
              onClick={() => router.push("/products")}
            >
              Fortsæt med at shoppe
            </button>

            {/* Checkout button - navigates to checkout page */}
            <button className='btn-primary' onClick={handleCheckout}>
              Til checkout
            </button>
          </div>
        </div>

        {/* Cart Items List Section */}
        <aside id='cart-items'>
          {/* Cart Items Section - maps through each item and renders CartItem component */}
          {cart.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              // Pass callbacks to handle quantity updates, notes updates, and removal
              onUpdateQuantity={updateQuantity}
              onUpdateNotes={updateNotes}
              onRemove={removeFromCart}
            />
          ))}
          <div className='total_price'>
            <p>I alt:</p>
            <p>{totalPrice} kr</p>
          </div>
        </aside>
      </section>

      <style jsx>{`
        .form-error-message {
          background: ${errorColors.errorBackground};
          padding: 0.75rem 1.25rem;
          border-radius: 0.5rem;
          margin: 0 auto 1.5rem auto;
          font-weight: 600;
          text-align: center;
          font-size: 1.1rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          max-width: 500px;
          animation: fadeIn 0.3s;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        #cart {
          padding: 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          background: ${backgroundColors.MidBackground};
          min-height: 70vh;
        }
        #cart-items {
          display: flex;
          flex-direction: column;
          background: ${backgroundColors.radiantBackground};
          padding: 10rem 7vw 2rem 2rem;
          gap: 1.5rem;
        }
        #cart-items .total_price {
          display: flex;
          justify-content: center;
          gap: 1rem;
          font-weight: 600;
          width: 100%;
          margin: 1rem auto 0 auto;
          background-color: ${backgroundColors.LightBackground};
          padding: 0.5rem 1rem;
          border-radius: 0.252323rem;
        }
        #cart-items .total_price p {
          font-size: ${text.subheadingtext};
        }
        #cart-summary {
          padding: 10rem 1rem 2rem 7vw;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .checkout-form {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          background: ${backgroundColors.LightBackground};
          padding: 2rem;
          border-radius: 0.5rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        h1 {
          text-align: center;
        }

        .form-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          border: none;
          padding: 0;
          margin: 0;
          transition: all 200ms ease;
        }

        .form-section legend {
          font-size: 1.1rem;
          font-weight: 600;
          padding: 0;
          margin: 0 0 0.5rem 0;
          color: ${text.textColors};
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .form-group label {
          font-weight: 600;
          font-size: 0.95rem;
          color: ${text.textColors};
        }

        .form-group input {
          padding: 0.75rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.4rem;
          font-size: 1rem;
          font-family: inherit;
          transition: all 200ms ease;
        }

        .date-input-wrapper {
          display: flex;
          align-items: center;
          background: ${backgroundColors.actuallyWhite};
          border: 2px solid ${interactable.btn_main};
          border-radius: 500px;
          width: fit-content;
          padding: 0.5rem 1.25rem;
          box-shadow: 0 4px 12px rgba(209, 140, 250, 0.15);
          transition: all 250ms ease;
          position: relative;
          cursor: pointer;
        }

        .date-input-wrapper:hover {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 6px 16px rgba(209, 140, 250, 0.25);
          transform: translateY(-2px);
        }

        .date-input-wrapper:focus-within {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 4px rgba(209, 140, 250, 0.2);
        }

        .date-input-wrapper input {
          border: none;
          padding: 0.65rem 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          background: transparent;
          min-width: 180px;
          color: ${text.textColors};
          cursor: pointer;
        }

        .date-input-wrapper input::-webkit-calendar-picker-indicator {
          cursor: pointer;
          filter: invert(48%) sepia(79%) saturate(500%) hue-rotate(240deg)
            brightness(95%) contrast(92%);
          opacity: 0.8;
          transition: opacity 200ms ease;
          width: 1.5rem;
          height: 1.5rem;
        }

        .date-input-wrapper input::-webkit-calendar-picker-indicator:hover {
          opacity: 1;
          transform: scale(1.1);
        }

        .date-input-wrapper input:focus {
          outline: none;
          border: none;
          box-shadow: none;
        }

        .form-group input:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 3px rgba(209, 140, 250, 0.1);
        }

        .form-group.delivery-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: normal;
          color: ${text.textColors};
          margin-top: 0.5rem;
        }

        .form-group.delivery-checkbox label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.65rem 0.85rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.8rem;
          background: ${backgroundColors.actuallyWhite};
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.03);
          transition: 250ms ease;
          cursor: pointer;
          margin: 0;
          font-weight: 600;
        }

        .form-group.delivery-checkbox label:hover {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 12px 20px rgba(0, 0, 0, 0.05);
        }

        .form-group.delivery-checkbox label:has(input:checked) {
          background: ${interactable.btn_hover};
          border-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }

        .form-group.delivery-checkbox label:has(input:checked) span {
          color: ${text.altTextColors};
        }

        .form-group.delivery-checkbox label:has(input:checked):hover {
          background: ${errorColors.errorBackground};
          border-color: ${errorColors.errorBackground};
          color: ${text.altTextColors};
        }

        .form-group.delivery-checkbox label:has(input:checked):hover span {
          color: ${text.altTextColors};
        }

        .delivery-fields-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          max-height: 0;
          overflow: hidden;
          transition: 400ms ease;
          opacity: 0;
        }

        .delivery-fields-container:has(.form-group) {
          max-height: 500px;
          opacity: 1;
        }

        .form-group.delivery-checkbox input {
          cursor: pointer;
          accent-color: ${interactable.btn_main};
          padding: 0;
          margin: 0;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .button-group {
          display: flex;
          justify-content: space-evenly;
          margin-top: 1rem;
          flex-wrap: nowrap;
          flex-direction: row;
        }
        .btn-secondary,
        .btn-primary {
          background-color: ${interactable.btn_main};
          color: ${text.textColors};
          border: none;
          padding: 0.75rem 2rem;
          border-radius: 5000px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: all 250ms ease;
        }
        .btn-secondary:hover,
        .btn-primary:hover {
          background-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #cart {
            grid-template-columns: 1fr;
          }
          #cart-summary {
            grid-row: 2;
            padding: 2rem 1rem 4rem 1rem;
          }
          #cart-items {
            align-items: center;
          }
        }
        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          .form-row {
            grid-template-columns: 1fr;
          }
          .checkout-form {
            padding: 1.5rem;
          }
          #cart {
            grid-template-columns: 1fr;
          }
          #cart-summary {
            grid-row: 2;
            padding: 2rem 1rem 4rem 1rem;
          }
          .button-group {
            display: flex;
            margin-top: 1rem;
            gap: 2.5rem;
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
}
