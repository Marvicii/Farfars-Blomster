import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import ConfirmModal from "../../compontents/confirm_modal";
import { productsAPI, API_BASE_URL } from "../../services/api";
import {
  interactable,
  text,
  errorColors,
  decorationColors,
  backgroundColors,
} from "../../assets/styles/variables";

export default function NewProduct() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [createForm, setCreateForm] = useState({
    name: "",
    description: "",
    price_points: [100],
    events: [],
    added_product: [],
    multiplePurchase: false,
  });
  const [eventOptions, setEventOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [newEventName, setNewEventName] = useState("");
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmBackOpen, setConfirmBackOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        try {
          const parsed = JSON.parse(cached);
          setUser(parsed);
          if (parsed?.role !== "admin") {
            router.push("/products");
          }
        } catch (err) {
          router.push("/products");
        }
      } else {
        router.push("/products");
      }
    }
    loadEventNames();
    loadProducts();
  }, [router.asPath]);

  const loadEventNames = async () => {
    try {
      const names = await productsAPI.getEventNames();
      setEventOptions(names);
    } catch (err) {
      console.error("Failed to load events", err);
    }
  };

  const loadProducts = async () => {
    try {
      const products = await productsAPI.getAll();
      setProductOptions(products);
    } catch (err) {
      console.error("Failed to load products", err);
    }
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePriceChange = (idx, value) => {
    const newPrices = [...createForm.price_points];
    newPrices[idx] = value ? parseInt(value, 10) : "";
    setCreateForm((prev) => ({ ...prev, price_points: newPrices }));
  };

  const addPricePoint = () => {
    setCreateForm((prev) => ({
      ...prev,
      price_points: [...prev.price_points, 100],
    }));
  };

  const removePricePoint = (idx) => {
    setCreateForm((prev) => ({
      ...prev,
      price_points: prev.price_points.filter((_, i) => i !== idx),
    }));
  };

  const toggleEvent = (eventName) => {
    setCreateForm((prev) => {
      const newEvents = prev.events.includes(eventName)
        ? prev.events.filter((e) => e !== eventName)
        : [...prev.events, eventName];
      return { ...prev, events: newEvents };
    });
  };

  const getFilteredProducts = () => {
    const itemsPerPage = 10;
    const filtered = productOptions.filter((p) =>
      p.name.toLowerCase().includes(productSearchTerm.toLowerCase())
    );
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const start = (productPage - 1) * itemsPerPage;
    const paginatedProducts = filtered.slice(start, start + itemsPerPage);
    return { paginatedProducts, totalPages, filteredCount: filtered.length };
  };

  const handleAddEventName = () => {
    const value = (newEventName || "").trim();
    if (!value) return;
    setEventOptions((prev) => {
      if (prev.includes(value)) return prev;
      return [...prev, value].sort();
    });
    setCreateForm((prev) => ({
      ...prev,
      events: prev.events.includes(value)
        ? prev.events
        : [...prev.events, value],
    }));
    setNewEventName("");
  };

  const toggleProduct = (productId) => {
    setCreateForm((prev) => {
      const newProducts = prev.added_product.includes(productId)
        ? prev.added_product.filter((id) => id !== productId)
        : [...prev.added_product, productId];
      return { ...prev, added_product: newProducts };
    });
  };
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) {
      setFormError("");
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    const maxFiles = 6;
    const validFiles = [];

    for (const file of files) {
      if (!allowed.includes(file.type)) {
        showError("Kun billedfiler (jpg, png, webp) er tilladt");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showError("Billedet er for stort (maks 5MB)");
        return;
      }
      validFiles.push(file);
    }

    if (!validFiles.length) return;

    const mergedFiles = [...imageFiles, ...validFiles].slice(0, maxFiles);
    const availableSlots = Math.max(0, maxFiles - imageFiles.length);
    const filesToPreview = validFiles.slice(0, availableSlots);
    const newPreviews = [
      ...imagePreviews,
      ...filesToPreview.map((file) => URL.createObjectURL(file)),
    ].slice(0, maxFiles);

    if (imageFiles.length + validFiles.length > maxFiles) {
      showError("Maks 6 billeder - overskydende blev ignoreret");
    } else {
      setFormError("");
    }

    setImageFiles(mergedFiles);
    setImagePreviews(newPreviews);
    if (e.target) e.target.value = "";
  };

  const removeImageAt = (idx) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => {
      const target = prev[idx];
      if (target && target.startsWith("blob:")) {
        URL.revokeObjectURL(target);
      }
      return prev.filter((_, i) => i !== idx);
    });
    setFormError("");
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const showError = (msg) => {
    setFormError(msg);
    setMessage("");
    scrollToTop();
  };

  const handleBackClick = () => {
    const hasText =
      createForm.name.trim() ||
      createForm.description.trim() ||
      createForm.events.length ||
      createForm.added_product.length;
    const priceChanged =
      createForm.price_points.length > 1 ||
      createForm.price_points.some((p, i) => (i === 0 ? p !== 100 : true));
    const hasImages = imageFiles.length > 0;

    const isDirty = hasText || priceChanged || hasImages;
    if (!isDirty) {
      router.back();
    } else {
      setConfirmBackOpen(true);
    }
  };

  const confirmBackNavigation = () => {
    setConfirmBackOpen(false);
    router.back();
  };

  const cancelBackNavigation = () => setConfirmBackOpen(false);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    setFormError("");

    if (imageFiles.length < 1) {
      showError("Tilføj mindst ét billede (maks 6)");
      setSubmitting(false);
      return;
    }

    // Validation
    if (!createForm.name || !createForm.name.trim()) {
      showError("Navn er påkrævet");
      setSubmitting(false);
      return;
    }

    if (!createForm.description || !createForm.description.trim()) {
      showError("Beskrivelse er påkrævet");
      setSubmitting(false);
      return;
    }

    const validPrices = createForm.price_points.filter((p) => p);
    if (!validPrices || validPrices.length === 0) {
      showError("Mindst ét prispunkt er påkrævet");
      setSubmitting(false);
      return;
    }

    if (!createForm.events || createForm.events.length === 0) {
      showError("Mindst én anledning er påkrævet");
      setSubmitting(false);
      return;
    }

    try {
      // Create FormData for multipart upload
      const formData = new FormData();
      formData.append("name", createForm.name);
      formData.append("description", createForm.description);
      formData.append("price_points", JSON.stringify(validPrices));
      formData.append("events", JSON.stringify(createForm.events));
      formData.append(
        "added_product",
        JSON.stringify(createForm.added_product)
      );
      formData.append("multiplePurchase", createForm.multiplePurchase);

      // Append image files
      imageFiles.forEach((file) => {
        formData.append("images", file);
      });

      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Kunne ikke oprette produkt");
      }

      await res.json();
      setFormError("");
      setMessage("Produkt oprettet");
      scrollToTop();
      setTimeout(() => {
        router.push("/products");
      }, 800);
    } catch (err) {
      showError(err.message || "Fejl ved oprettelse af produkt");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id='display-product-section'>
      <button onClick={handleBackClick} className='btn-ghost'>
        <span className='back-icon' aria-hidden='true'>
          &lt;
        </span>
        Tilbage
      </button>

      <ConfirmModal
        open={confirmBackOpen}
        title='Forlad uden at gemme?'
        message='Udfyldt indhold og valgte billeder går tabt, hvis du går tilbage nu.'
        confirmLabel='Gå tilbage'
        cancelLabel='Bliv'
        onConfirm={confirmBackNavigation}
        onCancel={cancelBackNavigation}
      />

      <h1>Opret nyt produkt</h1>

      {message && <p className='success'>{message}</p>}
      {formError && <p className='error'>{formError}</p>}

      <form onSubmit={handleCreateSubmit} className='form-layout'>
        <div className='form-grid'>
          <aside className='media-panel'>
            <p className='form-label'>Billeder (min 1, maks 6)</p>
            <p className='hint'>
              Træk slip eller vælg billeder (jpg, png, webp). Maks 5MB pr. fil.
            </p>
            <label className='dropzone'>
              <input
                type='file'
                accept='image/*'
                multiple
                onChange={handleImageChange}
                aria-label='Vælg billeder'
              />
              <span className='dropzone-text'>
                <span className='material-symbols-outlined' aria-hidden='true'>
                  upload
                </span>
                Vælg eller slip dine billeder her
              </span>
            </label>
            {imagePreviews.length > 0 && (
              <ul className='preview-grid'>
                {imagePreviews.map((src, idx) => (
                  <li key={idx} className='preview-card'>
                    <button
                      type='button'
                      className='preview-button'
                      onClick={() => removeImageAt(idx)}
                      aria-label={`Fjern billede ${idx + 1}`}
                    >
                      <img src={src} alt={`Forhåndsvisning ${idx + 1}`} />
                      <span className='overlay'>
                        <span
                          className='material-symbols-outlined'
                          aria-hidden='true'
                        >
                          delete
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <div className='form-stack'>
            <div className='form-group'>
              <label htmlFor='name'>Navn</label>
              <input
                id='name'
                type='text'
                name='name'
                value={createForm.name}
                onChange={handleCreateChange}
                required
              />
            </div>

            <div className='form-group'>
              <label htmlFor='description'>Beskrivelse</label>
              <textarea
                id='description'
                name='description'
                value={createForm.description}
                onChange={handleCreateChange}
                rows={4}
              />
            </div>

            <div className='form-group'>
              <label>Prispunkter</label>
              <div className='price-points'>
                {createForm.price_points.map((price, idx) => (
                  <div key={idx} className='price-row'>
                    <input
                      type='number'
                      value={price}
                      onChange={(e) => handlePriceChange(idx, e.target.value)}
                      placeholder='Pris'
                      min='0'
                    />
                    {createForm.price_points.length > 1 && (
                      <button
                        type='button'
                        onClick={() => removePricePoint(idx)}
                        className='btn-remove'
                        aria-label='Fjern prispunkt'
                      >
                        <span
                          className='material-symbols-outlined'
                          aria-hidden='true'
                        >
                          delete
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type='button' onClick={addPricePoint} className='btn-add'>
                + Tilføj prispunkt
              </button>
            </div>

            <div className='form-group' style={{ marginTop: "1.5rem" }}>
              <label className='checkbox-with-title'>
                <span>Tillad fler-køb</span>
                <input
                  id='multiplePurchase'
                  type='checkbox'
                  checked={createForm.multiplePurchase}
                  onChange={(e) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      multiplePurchase: e.target.checked,
                    }))
                  }
                />
              </label>
            </div>

            <div className='form-group'>
              <label>Anledninger</label>
              <div className='event-adder'>
                <input
                  type='text'
                  placeholder='Tilføj ny anledning (f.eks. Julefrokost)'
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddEventName();
                    }
                  }}
                />
                <button
                  type='button'
                  onClick={handleAddEventName}
                  className='btn-add'
                >
                  <span
                    className='material-symbols-outlined'
                    aria-hidden='true'
                  >
                    add
                  </span>
                  Tilføj anledning
                </button>
              </div>
              <ul className='checkbox-group two-col'>
                {eventOptions.length === 0 ? (
                  <p>Ingen anledninger fundet</p>
                ) : (
                  eventOptions.map((event) => (
                    <li key={event} className='checkbox-label'>
                      <label>
                        <input
                          type='checkbox'
                          checked={createForm.events.includes(event)}
                          onChange={() => toggleEvent(event)}
                        />
                        <span>{event}</span>
                      </label>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className='full-row'>
          <div className='form-group'>
            <label className='addon-label'>Produkter til tilkøb</label>
            <input
              type='text'
              placeholder='Søg efter produktnavn...'
              value={productSearchTerm}
              onChange={(e) => {
                setProductSearchTerm(e.target.value);
                setProductPage(1);
              }}
              className='product-search-input'
            />
            {(() => {
              const { paginatedProducts, totalPages, filteredCount } =
                getFilteredProducts();
              return (
                <>
                  {filteredCount === 0 ? (
                    <p>Ingen produkter fundet</p>
                  ) : (
                    <>
                      <ul className='product-list'>
                        {paginatedProducts.map((product) => (
                          <li key={product.id} className='product-checkbox'>
                            <label>
                              <input
                                type='checkbox'
                                checked={createForm.added_product.includes(
                                  product.id
                                )}
                                onChange={() => toggleProduct(product.id)}
                              />
                              <span>{product.name}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                      {totalPages > 1 && (
                        <div
                          style={{
                            display: "flex",
                            gap: "0.5rem",
                            justifyContent: "center",
                            marginTop: "1rem",
                            alignItems: "center",
                          }}
                        >
                          <button
                            type='button'
                            onClick={() =>
                              setProductPage((p) => Math.max(1, p - 1))
                            }
                            disabled={productPage === 1}
                            className='pagination-btn'
                          >
                            Forrige
                          </button>
                          <span
                            style={{ fontSize: "0.9rem", fontWeight: "600" }}
                          >
                            Side {productPage} af {totalPages}
                          </span>
                          <button
                            type='button'
                            onClick={() =>
                              setProductPage((p) => Math.min(totalPages, p + 1))
                            }
                            disabled={productPage === totalPages}
                            className='pagination-btn'
                          >
                            Næste
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              );
            })()}
          </div>
        </div>

        <button type='submit' disabled={submitting} className='btn-submit'>
          {submitting ? "Gemmer..." : "Opret produkt"}
        </button>
      </form>

      <style jsx>{`
        #display-product-section {
          padding: 8rem 5rem 4rem 5rem;
          background-color: ${backgroundColors.MidBackground};
        }
        h1 {
          margin-bottom: 1.5rem;
          text-align: center;
        }
        .success {
          background-color: ${decorationColors.DarkDecoration};
          color: ${text.altTextColors};
          padding: 0.5rem 1rem;
          border-radius: 0.6rem;
          margin: 0 auto 1rem auto;
          font-weight: 600;
          text-align: center;
        }
        .error {
          background-color: ${errorColors.errorBackground};
          width: fit-content;
          padding: 0.5rem 1rem;
          border-radius: 0.6rem;
          margin: 0 auto 1rem auto;
          font-weight: 600;
          text-align: center;
        }
        .form-layout {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .form-layout .form-grid {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (max-width: 1024px) and (min-width: 721px) {
          .form-layout .form-grid {
            grid-template-columns: 1fr 1fr;
          }
          #display-product-section {
            padding: 8rem 3rem 4rem 3rem;
          }
        }
        @media (max-width: 720px) {
          .form-layout .form-grid {
            grid-template-columns: 1fr;
          }
          #display-product-section {
            padding: 8rem 2rem 4rem 2rem;
          }
        }
        .media-panel,
        .form-stack,
        .full-row {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: ${backgroundColors.whiteBackground};
          padding: 1.5rem 2rem;
          border: 1px solid rgba(0, 0, 0, 0.06);
          border-radius: 0.8rem;
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.04);
        }
        .full-row {
          border: 1px solid rgba(0, 0, 0, 0.06);
          border-radius: 0.8rem;
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.04);
        }
        .btn-submit {
          width: fit-content;
          margin: 0 auto;
          grid-column: 1 / -1;
        }
        .addon-label {
          text-align: center;
          font-weight: 700;
          margin-bottom: 0.5rem;
          font-size: 1.25rem;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        label {
          font-weight: 600;
          color: ${text.textColors};
        }
        .form-label {
          font-weight: 700;
          color: ${text.textColors};
        }
        .hint {
          font-size: 0.9rem;
          color: rgba(16, 16, 16, 0.7);
          margin: -0.25rem 0 0.5rem;
        }
        input[type="text"],
        input[type="number"],
        textarea,
        select {
          width: 100%;
          padding: 0.65rem 0.9rem;
          border-radius: 0.6rem;
          border: 2px solid ${interactable.btn_main};
          font-size: 1rem;
          transition: 250ms ease;
        }
        input[type="text"]:hover,
        input[type="number"]:hover,
        textarea:hover,
        select:hover {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 10px 18px rgba(0, 0, 0, 0.06);
        }
        input[type="text"]:focus,
        input[type="number"]:focus,
        textarea:focus,
        select:focus {
          outline: none;
          border-color: ${interactable.btn_hover};
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
          transform: scale(1.01);
        }
        textarea {
          resize: vertical;
          font-family: inter, sans-serif;
        }
        .price-points {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .price-row {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }
        .price-row input {
          flex: 1;
        }
        .checkbox-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .product-list {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0.5rem;
        }
        @media (min-width: 641px) {
          .product-list {
            grid-template-columns: 1fr 1fr;
          }
        }
        @media (min-width: 1008px) {
          .product-list {
            grid-template-columns: repeat(5, 1fr);
          }
        }
        .checkbox-group.two-col {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 0.75rem 1rem;
        }
        .event-adder {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .event-adder input {
          width: 100%;
        }
        @media (min-width: 600px) {
          .event-adder {
            flex-direction: row;
            align-items: center;
          }
          .event-adder input {
            flex: 1;
          }
        }
        .checkbox-label,
        .product-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: normal;
          color: ${text.textColors};
          cursor: pointer;
        }
        .checkbox-label label,
        .product-checkbox label {
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.65rem 0.85rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.8rem;
          background: ${backgroundColors.whiteBackground};
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.03);
          transition: 250ms ease;
        }
        .checkbox-label label:hover,
        .product-checkbox label:hover {
          border-color: ${interactable.btn_hover};
          box-shadow: 0 12px 20px rgba(22, 6, 6, 0.05);
          background: ${interactable.btn_main};
        }
        .checkbox-label label:has(input:checked),
        .product-checkbox label:has(input:checked) {
          background: ${interactable.btn_hover};
          border-color: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }
        .checkbox-label label:has(input:checked) span {
          color: ${text.altTextColors};
        }
        .checkbox-label label:has(input:checked):hover,
        .product-checkbox label:has(input:checked):hover {
          background: ${errorColors.errorBackground};
          border-color: ${errorColors.errorBackground};
          color: ${text.altTextColors};
        }
        .checkbox-label label:has(input:checked):hover span {
          color: ${text.altTextColors};
        }
        .checkbox-label input,
        .product-checkbox input {
          cursor: pointer;
          accent-color: ${interactable.btn_main};
        }
        .checkbox-with-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.75rem 1rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.6rem;
          background: ${backgroundColors.whiteBackground};
          transition: 250ms ease;
          cursor: pointer;
          width: 100%;
        }
        .checkbox-with-title:hover {
          border-color: ${interactable.btn_hover};
          background: ${backgroundColors.LightBackground};
        }
        .checkbox-with-title span {
          font-weight: 600;
          color: ${text.textColors};
          margin: 0;
        }
        .checkbox-with-title input {
          cursor: pointer;
          width: 24px;
          height: 24px;
          accent-color: ${interactable.btn_main};
        }
        .checkbox-with-title:has(input:checked) {
          background: ${interactable.btn_hover};
          border-color: ${interactable.btn_hover};
        }
        .checkbox-with-title:has(input:checked) span {
          color: ${text.altTextColors};
        }
        button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.65rem 1.5rem;
          border-radius: 5rem;
          background: ${interactable.btn_main};
          font-weight: 600;
          text-decoration: none;
          transition: 0.2s ease;
          color: ${text.textColors};
          outline: none;
          border: none;
          cursor: pointer;
          gap: 0.35rem;
        }
        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        button:hover:not(:disabled):not(.btn-ghost) {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          transform: translateY(-0.1rem);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
        }
        .btn-primary {
          background: ${interactable.btn_main};
          color: ${text.textColors};
        }
        .btn-add {
          background: ${interactable.btn_main};
          color: ${text.textColors};
        }
        .btn-remove {
          background: ${errorColors.errorBackground};
          color: ${text.altTextColors};
        }
        .btn-remove:hover {
          background: ${errorColors.errorHover};
          color: ${text.altTextColors};
        }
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
        }
        .btn-ghost:hover {
          background: ${errorColors.errorHover};
          border-color: ${errorColors.errorHover};
          color: #000;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }
        @media (max-width: 720px) {
          .btn-ghost {
            top: 6rem;
            left: 1rem;
          }
        }
        .back-icon {
          font-size: 1.1rem;
          line-height: 1;
          margin-right: 0.15rem;
        }
        .dropzone {
          position: relative;
          border: 2px dashed ${interactable.btn_main};
          border-radius: 0.8rem;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${backgroundColors.LightBackground};
          text-align: center;
          cursor: pointer;
        }
        .dropzone input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }
        .dropzone-text {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          align-items: center;
          color: ${text.textColors};
          font-weight: 600;
        }
        .dropzone-text .material-symbols-outlined {
          font-size: 1.6rem;
        }
        .preview-grid {
          margin-top: 0.75rem;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 0.75rem;
        }
        .preview-card {
          position: relative;
          border-radius: 0.6rem;
          overflow: hidden;
          border: 1px solid rgba(0, 0, 0, 0.06);
          background: #fff;
          aspect-ratio: 1;
        }
        .preview-button {
          position: relative;
          width: 100%;
          height: 100%;
          padding: 0;
          margin: 0;
          border: none;
          background: none;
          cursor: pointer;
          display: block;
          border-radius: inherit;
          overflow: hidden;
        }
        .preview-button img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .overlay {
          position: absolute;
          inset: 0;
          background: ${errorColors.errorBackground};
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          opacity: 0;
          transition: 0.2s ease;
        }
        .preview-button:hover .overlay,
        .preview-button:focus-visible .overlay {
          opacity: 0.9;
        }
        .overlay .material-symbols-outlined {
          font-size: 1.6rem;
        }
        .product-search-input {
          width: 100%;
          padding: 0.65rem 0.9rem;
          border-radius: 0.6rem;
          border: 2px solid ${interactable.btn_main};
          font-size: 1rem;
          margin-bottom: 0.5rem;
          transition: 250ms ease;
        }
        .product-search-input:focus {
          border-color: ${interactable.btn_hover};
        }
        .pagination-btn {
          padding: 0.5rem 1.25rem;
          border-radius: 5000px;
          border: none;
          background: ${interactable.btn_main};
          cursor: pointer;
          font-size: 0.9rem;
        }
        .pagination-btn:disabled {
          background: ${decorationColors.LightSecDecoration};
          cursor: default;
        }
        .pagination-btn:hover:not(:disabled) {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }
      `}</style>
    </section>
  );
}
