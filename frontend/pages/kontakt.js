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

  const days = [
    "mandag",
    "tirsdag",
    "onsdag",
    "torsdag",
    "fredag",
    "lørdag",
    "søndag",
  ];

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
      {user ? (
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
        </section>
      ) : (
        // Public: Contact Form
        <StoreInformation />
      )}

      <style jsx>{`
        #kontakt-admin {
          padding: 6rem 5rem 6rem 5rem;
          background: ${backgroundColors.LightBackground};
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
          justify-content: center;
        }

        .hero-banner {
          width: 100%;
          max-height: 20rem;
          overflow: hidden;
          border-radius: 1rem;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
          margin-bottom: 1rem;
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
        }
        #kontakt-admin form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem;
          width: 100%;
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
