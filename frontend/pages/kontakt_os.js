import { useEffect, useState } from "react";
import StoreInformation from "../sections/store_information";
import { API_BASE_URL, storeInformationAPI } from "../services/api";
import {
  interactable,
  text,
  backgroundColors,
  errorColors,
  decorationColors,
} from "../assets/styles/variables";

export default function Kontakt() {
  const [user, setUser] = useState(null);
  const [storeInfo, setStoreInfo] = useState(null);
  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    address: "",
    mandag: "",
    tirsdag: "",
    onsdag: "",
    torsdag: "",
    fredag: "",
    lørdag: "",
    søndag: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [contactForm, setContactForm] = useState({
    email: "",
    title: "",
    contents: "",
  });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [contactError, setContactError] = useState("");

  const days = [
    "mandag",
    "tirsdag",
    "onsdag",
    "torsdag",
    "fredag",
    "lørdag",
    "søndag",
  ];

  const isAdmin = user?.role === "admin";

  // Check authentication and load store info
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if user is logged in
    try {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        setUser(JSON.parse(cached));
      }
    } catch (err) {
      console.warn("Ignoring invalid authUser cache", err);
    }

    // Load store information
    async function loadStoreInfo() {
      try {
        const data = await storeInformationAPI.getBasic();
        const info = Array.isArray(data) ? data[0] : data;
        if (info) {
          setStoreInfo(info);
          // Handle opening_hours
          const newFormData = {
            phone: info.phone || "",
            email: info.email || "",
            address: info.address || "",
            mandag: "",
            tirsdag: "",
            onsdag: "",
            torsdag: "",
            fredag: "",
            lørdag: "",
            søndag: "",
          };

          if (info.opening_hours) {
            if (typeof info.opening_hours === "object") {
              // Populate individual day fields
              Object.keys(info.opening_hours).forEach((day) => {
                if (newFormData.hasOwnProperty(day)) {
                  newFormData[day] = info.opening_hours[day];
                }
              });
            } else if (typeof info.opening_hours === "string") {
              // Parse string format if needed
              const lines = info.opening_hours.split("\n");
              lines.forEach((line) => {
                const [day, hours] = line.split(": ");
                if (day && newFormData.hasOwnProperty(day.toLowerCase())) {
                  newFormData[day.toLowerCase()] = hours || "";
                }
              });
            }
          }

          setFormData(newFormData);

          // Set existing image preview if available
          if (info.store_image_url) {
            setImagePreview(`${API_BASE_URL}${info.store_image_url}`);
          }
        }
      } catch (err) {
        console.error(
          "der skete en fejl ved indlæsning af oplysningerne:",
          err
        );
      }
    }

    loadStoreInfo();
  }, []);

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactLoading(true);
    setContactMessage("");
    setContactError("");

    try {
      const res = await fetch(`${API_BASE_URL}/api/store-information/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(contactForm),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(
          body.error || "der skete en fejl ved afsendelse af besked"
        );
      }

      setContactMessage("Besked sendt! Vi vender tilbage snart.");
      setContactForm({ email: "", title: "", contents: "" });
    } catch (err) {
      setContactError(
        err.message || "Der skete en fejl ved afsendelse af besked"
      );
    } finally {
      setContactLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (5MB = 5 * 1024 * 1024 bytes)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setError("Billedet er for stort. Maksimal størrelse er 5MB.");
        setImageFile(null);
        setImagePreview(null);
        e.target.value = ""; // Reset input
        return;
      }

      // Check file type
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        setError("Kun billedfiler er tilladt (JPEG, PNG, GIF, WebP).");
        setImageFile(null);
        setImagePreview(null);
        e.target.value = ""; // Reset input
        return;
      }

      // Clear any previous errors
      setError("");
      setImageFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      // Build opening_hours object from individual day fields
      const opening_hours = {};
      days.forEach((day) => {
        if (formData[day]) {
          opening_hours[day] = formData[day];
        }
      });

      // Use FormData to handle both file and regular data
      const formDataToSend = new FormData();
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("address", formData.address);
      formDataToSend.append("opening_hours", JSON.stringify(opening_hours));

      // Add image if selected
      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      const res = await fetch(`${API_BASE_URL}/api/store-information/update`, {
        method: "PUT",
        credentials: "include",
        body: formDataToSend,
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(
          body.error || "der skete en fejl ved opdatering af information"
        );
      }

      setMessage("oplysningerne er blevet opdateret");
      // Clear image selection after successful upload
      setImageFile(null);
    } catch (err) {
      setError(
        err.message || "Der skete en fejl ved opdatering af oplysningerne"
      );
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      {isAdmin ? (
        // Admin: Change Information Form
        <section id='kontakt-admin'>
          {imagePreview && (
            <div className='hero-banner'>
              <img src={imagePreview} alt='Butiksbillede' />
            </div>
          )}
          <h1>Rediger kontakt information</h1>
          {message && <p className='success-msg'>{message}</p>}
          {error && <p className='error-msg'>{error}</p>}

          <form onSubmit={handleSubmit} id='info-form'>
            <div id='general-information'>
              <h2 style={{ fontSize: text.subheadingtext }}>
                General information
              </h2>
              <label>
                Telefon
                <input
                  type='tel'
                  name='phone'
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder='Telefonnummer'
                />
              </label>

              <label>
                Email
                <input
                  type='email'
                  name='email'
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder='Email adresse'
                />
              </label>

              <label>
                Adresse
                <input
                  type='text'
                  name='address'
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder='Vej navn og nummer'
                />
              </label>

              <label id='store-image-label'>
                <span className='psudolabel'>Butiksbillede</span>
                <input
                  type='file'
                  accept='image/*'
                  onChange={handleImageChange}
                  id='file-input'
                  style={{ display: "none" }}
                />
                <button
                  type='button'
                  onClick={() => document.getElementById("file-input").click()}
                  className='file-upload-btn'
                >
                  Vælg billede
                </button>
                {imageFile && !imageFile.name.includes("store_image") && (
                  <span className='file-upload-filename'>{imageFile.name}</span>
                )}
              </label>
            </div>

            <div id='opening-hours'>
              <h2
                style={{ fontSize: text.subheadingtext, marginBottom: "1rem" }}
              >
                Åbningstider
              </h2>
              {days.map((day) => (
                <label key={day}>
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                  <input
                    type='text'
                    name={day}
                    value={formData[day]}
                    onChange={handleInputChange}
                    placeholder='f.eks. 09:00-17:30'
                  />
                </label>
              ))}
            </div>

            <button type='submit' disabled={loading}>
              {loading ? "Gemmer..." : "Gem ændringer"}
            </button>
          </form>
          <svg
            className='contact-bg-svg'
            width='1440'
            height='754'
            viewBox='0 0 1440 754'
            xmlns='http://www.w3.org/2000/svg'
          >
            <g className='bg-shape'>
              <path d='M444.38 753.551C794.615 753.551 1078.54 473.183 1078.54 127.331C1078.54 -218.52 794.615 -498.889 444.38 -498.889C94.1458 -498.889 -189.775 -218.52 -189.775 127.331C-189.775 473.183 94.1458 753.551 444.38 753.551Z' />
              <path d='M1004.55 753.551C1354.79 753.551 1638.71 473.183 1638.71 127.331C1638.71 -218.52 1354.79 -498.889 1004.55 -498.889C654.317 -498.889 370.396 -218.52 370.396 127.331C370.396 473.183 654.317 753.551 1004.55 753.551Z' />
              <path d='M724.466 688.842C1074.7 688.842 1358.62 408.474 1358.62 62.622C1358.62 -283.23 1074.7 -563.598 724.466 -563.598C374.232 -563.598 90.3105 -283.23 90.3105 62.622C90.3105 408.474 374.232 688.842 724.466 688.842Z' />
            </g>
          </svg>
        </section>
      ) : (
        // Public: Contact Form
        <>
          <StoreInformation />
          <section id='contact-section'>
            <h1>Tag i kontakt med os.</h1>
            <form onSubmit={handleContactSubmit} id='contact-form'>
              {contactMessage && (
                <p className='contact-success-msg'>{contactMessage}</p>
              )}
              {contactError && (
                <p className='contact-error-msg'>{contactError}</p>
              )}
              <label>
                Email
                <input
                  type='email'
                  name='email'
                  value={contactForm.email}
                  onChange={handleContactChange}
                  placeholder='Din email adresse'
                  required
                />
              </label>
              <label>
                Titel
                <input
                  type='text'
                  name='title'
                  value={contactForm.title}
                  onChange={handleContactChange}
                  placeholder='Emne for besked'
                  required
                />
              </label>
              <label>
                Besked
                <textarea
                  name='contents'
                  value={contactForm.contents}
                  onChange={handleContactChange}
                  placeholder='Skriv din besked her...'
                  rows='6'
                  required
                />
              </label>
              <button type='submit' disabled={contactLoading}>
                {contactLoading ? "Sender..." : "Send besked"}
              </button>
            </form>
            <div id='contact-assurance'>
              {storeInfo?.store_image_url && (
                <img
                  src={`${API_BASE_URL}${storeInfo.store_image_url}`}
                  alt='Butiksbillede'
                  className='contact-image'
                />
              )}
              <p className='contact-intro'>
                Du er altid velkommen til at kontakte os, uanset om du har
                spørgsmål, ønsker rådgivning eller har brug for hjælp til en
                bestilling. Vi bestræber os på at besvare alle henvendelser så
                hurtigt som muligt og vender tilbage, så snart vi kan.
              </p>
            </div>

            <svg
              className='contact-bg-svg'
              width='1440'
              height='754'
              viewBox='0 0 1440 754'
              xmlns='http://www.w3.org/2000/svg'
            >
              <g className='bg-shape'>
                <path d='M444.38 753.551C794.615 753.551 1078.54 473.183 1078.54 127.331C1078.54 -218.52 794.615 -498.889 444.38 -498.889C94.1458 -498.889 -189.775 -218.52 -189.775 127.331C-189.775 473.183 94.1458 753.551 444.38 753.551Z' />
                <path d='M1004.55 753.551C1354.79 753.551 1638.71 473.183 1638.71 127.331C1638.71 -218.52 1354.79 -498.889 1004.55 -498.889C654.317 -498.889 370.396 -218.52 370.396 127.331C370.396 473.183 654.317 753.551 1004.55 753.551Z' />
                <path d='M724.466 688.842C1074.7 688.842 1358.62 408.474 1358.62 62.622C1358.62 -283.23 1074.7 -563.598 724.466 -563.598C374.232 -563.598 90.3105 -283.23 90.3105 62.622C90.3105 408.474 374.232 688.842 724.466 688.842Z' />
              </g>
            </svg>
          </section>
        </>
      )}

      <style jsx>{`
        #storeInformation {
          padding-top: 4rem;
        }
        #contact-section {
          padding: 3rem 10rem;
          background: ${backgroundColors.radiantBackground};
          display: grid;
          grid-template-columns: 1fr 1fr;
          row-gap: 2rem;
          column-gap: 4rem;
          position: relative;
          overflow: hidden;
        }
        #contact-section h1 {
          font-size: ${text.headingtext};
          color: ${text.textColors};
          grid-column: 1 / span 2;
          text-align: center;
          margin: 0;
          z-index: 1;
        }
        #contact-assurance {
          width: 80%;
          background-color: ${backgroundColors.LightBackground};
          padding: 1rem 1.5rem;
          gap: 1rem;
          border-radius: 0.25rem;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          text-align: center;
          margin: 0 auto;
          z-index: 1;
        }

        .contact-bg-svg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: auto;
          z-index: 0;
        }

        .contact-bg-svg .bg-shape path {
          fill: ${decorationColors.LightSecDecoration};
          opacity: 0.1;
        }
        .contact-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 0.15rem;
          box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.18);
        }
        #contact-form {
          background-color: ${backgroundColors.LightBackground};
          padding: 1rem 2rem;
          border-radius: 0.3rem;
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          z-index: 1;
        }
        #contact-form label {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          font-weight: 600;
        }
        #contact-form input,
        #contact-form textarea {
          padding: 0.75rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.5rem;
          font-size: 1rem;
          font-family: inherit;
          transition: 0.25s ease;
        }
        #contact-form input:focus,
        #contact-form textarea:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
        }
        #contact-form textarea {
          resize: vertical;
          min-height: 10rem;
        }
        #contact-form button {
          padding: 0.75rem 1.5rem;
          border-radius: 500px;
          background: ${interactable.btn_main};
          color: ${text.textColors};
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          margin: 0 auto;
          font-size: 1rem;
          margin-top: 1rem;
        }
        #contact-form button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
          font-style: italic;
        }
        #contact-form button:hover:not(:disabled) {
          background: ${interactable.btn_hover};
          transform: translateY(-0.1rem);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
        }
        .contact-success-msg {
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          background-color: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
          font-weight: 600;
          text-align: center;
          animation: fadeIn 0.3s ease;
        }
        .contact-error-msg {
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          background-color: ${errorColors.errorBackground};
          font-weight: 600;
          text-align: center;
          animation: fadeIn 0.3s ease;
        }
        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #contact-section {
            padding: 3rem 5rem;
            background: ${backgroundColors.radiantBackground};
            display: grid;
            grid-template-columns: 1fr 1fr;
            row-gap: 1rem;
            column-gap: 2rem;
          }
          #contact-assurance {
            width: 100%;
          }
        }

        @media (max-width: 640px) {
          #contact-section {
            grid-template-columns: 1fr;
            padding: 5rem 3rem;
          }
          #contact-section h1 {
            grid-column: 1 / span 1;
          }
          #contact-assurance {
            grid-row: 2;
            width: 100%;
          }
        }

        /* logged in as an admin */
        #kontakt-admin {
          padding: 6rem 5rem 6rem 5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
          justify-content: center;
          background: ${backgroundColors.radiantBackground};
          position: relative;
        }

        .hero-banner {
          width: 100%;
          max-height: 20rem;
          overflow: hidden;
          border-radius: 1rem;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
          margin-bottom: 1rem;
          z-index: 1;
        }

        .hero-banner img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        h1 {
          font-size: ${text.headingtext};
          color: #111827;
          margin: 0;
          z-index: 1;
        }
        #kontakt-admin form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem;
          width: 100%;
          z-index: 1;
          background: ${backgroundColors.LightBackground};
          padding: 2rem;
          border-radius: 0.5rem;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1);
        }
        #general-information {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        #general-information label {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          font-weight: 600;
        }
        #general-information #store-image-label {
          display: grid;
          grid-template-columns: auto auto;
          align-items: center;
          column-gap: 1rem;
        }
        #general-information #store-image-label .psudolabel {
          grid-column: 1 / span 2;
        }
        #general-information #store-image-label button {
          width: fit-content;
          border-radius: 5rem;
        }
        #general-information #store-image-label .file-upload-filename {
          font-size: 0.9rem;
          color: ${decorationColors.DarkDecoration};
          font-weight: normal;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 15rem;
        }

        #general-information h2 {
          text-align: center;
        }
        #opening-hours {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        #opening-hours label {
          display: grid;
          grid-template-columns: 1fr 3fr;
          align-items: center;
          gap: 1rem;
          text-align: right;
          font-weight: 600;
        }

        #opening-hours h2 {
          text-align: center;
          grid-column: 1 / span 2;
        }
        .success-msg,
        .error-msg {
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-weight: 600;
          animation: fadeIn 0.3s ease;
          height: fit-content;
          width: fit-content;
          text-align: center;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            max-height: 0;
            padding: 0;
          }
          to {
            opacity: 1;
            max-height: 100%;
            padding: 0.5rem 1rem;
          }
        }

        .success-msg {
          background-color: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
        }

        .error-msg {
          background-color: ${errorColors.errorBackground};
        }

        input {
          padding: 0.75rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.5rem;
          font-size: 1rem;
          font-family: inherit;
          transition: 0.25s ease;
        }

        input:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
          transform: scale(1.02);
        }

        .file-upload-btn {
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          background: ${interactable.btn_main};
          color: ${text.textColors};
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.9rem;
          width: fit-content;
          grid-column: auto;
          justify-self: start;
        }

        .file-upload-btn:hover {
          background: ${interactable.btn_hover};
          transform: scale(1.05);
        }

        button {
          grid-column: 1 / span 2;
          justify-self: center;
          display: inline-block;
          width: fit-content;
          padding: 0.75rem 1.5rem;
          border-radius: 5rem;
          background: ${interactable.btn_main};
          color: ${text.textColors};
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 1rem;
        }

        button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
          font-style: italic;
        }

        button:hover:not(:disabled) {
          background: ${interactable.btn_hover};
          transform: translateY(-0.1rem);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-0.5rem);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #kontakt-admin {
            padding: 4rem 3rem 4rem 3rem;
          }
          #kontakt-admin form {
            gap: 1rem;
          }
        }

        @media (max-width: 640px) {
          #kontakt-admin {
            margin: 0;
            padding: 3rem 1.5rem 3rem 1.5rem;
          }
          #kontakt-admin form {
            display: flex;
            flex-direction: column;
          }
          #kontakt-admin form h2 {
            margin: 0;
          }
          #kontakt-admin button {
            grid-column: auto;
            margin: 1rem auto 0 auto;
          }
        }
      `}</style>
    </>
  );
}
