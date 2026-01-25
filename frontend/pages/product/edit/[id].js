import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import ConfirmModal from "../../../compontents/confirm_modal";
import { productsAPI, API_BASE_URL } from "../../../services/api";
import {
  interactable,
  text,
  errorColors,
  decorationColors,
  backgroundColors,
} from "../../../assets/styles/variables";

export default function EditProduct() {
  const router = useRouter();
  const { id } = router.query;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editForm, setEditForm] = useState({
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
  const [allImages, setAllImages] = useState([]); // Combined list: { id, src, isNew, file? }
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmBackOpen, setConfirmBackOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [originalData, setOriginalData] = useState(null);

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

  useEffect(() => {
    if (id && user?.role === "admin") {
      loadProduct();
    }
  }, [id, user]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const product = await productsAPI.getById(id);
      const formData = {
        name: product.name || "",
        description: product.description || "",
        price_points: Array.isArray(product.price_points)
          ? product.price_points
          : [100],
        events: product.events || [],
        added_product: product.added_product || [],
        multiplePurchase: product.multiplePurchase || false,
        image_count: product.image_urls?.length || 0,
      };
      setEditForm(formData);
      setOriginalData(formData);

      // Load existing images as combined list
      if (product.image_urls && Array.isArray(product.image_urls)) {
        const existingImagesList = product.image_urls.map((url, idx) => ({
          id: `existing-${idx}`,
          src: `${API_BASE_URL}${url}`,
          isNew: false,
          originalUrl: url,
        }));
        setAllImages(existingImagesList);
      }

      setLoading(false);
    } catch (err) {
      console.error("Failed to load product", err);
      showError("Kunne ikke indlæse produkt");
      setLoading(false);
    }
  };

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
      setProductOptions(products.filter((p) => p.id !== parseInt(id)));
    } catch (err) {
      console.error("Failed to load products", err);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePriceChange = (idx, value) => {
    const newPrices = [...editForm.price_points];
    newPrices[idx] = value ? parseInt(value, 10) : "";
    setEditForm((prev) => ({ ...prev, price_points: newPrices }));
  };

  const addPricePoint = () => {
    setEditForm((prev) => ({
      ...prev,
      price_points: [...prev.price_points, 100],
    }));
  };

  const removePricePoint = (idx) => {
    setEditForm((prev) => ({
      ...prev,
      price_points: prev.price_points.filter((_, i) => i !== idx),
    }));
  };

  const toggleEvent = (eventName) => {
    setEditForm((prev) => {
      const newEvents = prev.events.includes(eventName)
        ? prev.events.filter((e) => e !== eventName)
        : [...prev.events, eventName];
      return { ...prev, events: newEvents };
    });
  };

  const getFilteredProducts = () => {
    const itemsPerPage = 5;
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
    setEditForm((prev) => ({
      ...prev,
      events: prev.events.includes(value)
        ? prev.events
        : [...prev.events, value],
    }));
    setNewEventName("");
  };

  const toggleProduct = (productId) => {
    setEditForm((prev) => {
      const newProducts = prev.added_product.includes(productId)
        ? prev.added_product.filter((pid) => pid !== productId)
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

    const currentTotal = allImages.length;
    const availableSlots = Math.max(0, maxFiles - currentTotal);
    const filesToAdd = validFiles.slice(0, availableSlots);

    // Create preview entries for new files
    const newImageEntries = filesToAdd.map((file, idx) => ({
      id: `new-${Date.now()}-${idx}`,
      src: URL.createObjectURL(file),
      isNew: true,
      file: file,
    }));

    setAllImages((prev) => [...prev, ...newImageEntries]);

    if (validFiles.length > availableSlots) {
      showError(
        `Maks ${maxFiles} billeder i alt - overskydende blev ignoreret`
      );
    } else {
      setFormError("");
    }

    if (e.target) e.target.value = "";
  };

  const removeImage = (imageId) => {
    setAllImages((prev) => {
      const updated = prev.filter((img) => img.id !== imageId);
      // Revoke blob URLs for deleted images
      const removed = prev.find((img) => img.id === imageId);
      if (removed && removed.isNew && removed.src.startsWith("blob:")) {
        URL.revokeObjectURL(removed.src);
      }
      return updated;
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

  const hasChanges = () => {
    if (!originalData) return false;

    const formChanged =
      editForm.name !== originalData.name ||
      editForm.description !== originalData.description ||
      JSON.stringify(editForm.price_points.sort((a, b) => a - b)) !==
        JSON.stringify(originalData.price_points.sort((a, b) => a - b)) ||
      JSON.stringify(editForm.events.sort()) !==
        JSON.stringify(originalData.events.sort()) ||
      JSON.stringify(editForm.added_product.sort((a, b) => a - b)) !==
        JSON.stringify(originalData.added_product.sort((a, b) => a - b));

    const imagesChanged =
      allImages.some((img) => img.isNew) ||
      allImages.filter((img) => !img.isNew).length !== originalData.image_count;

    return formChanged || imagesChanged;
  };

  const handleBackClick = () => {
    if (!hasChanges()) {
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

  const confirmDeleteProduct = async () => {
    setConfirmDeleteOpen(false);
    setSubmitting(true);
    try {
      await productsAPI.delete(id);
      setMessage("");
      router.push("/products");
    } catch (err) {
      showError(err.message || "Kunne ikke slette produkt");
      setSubmitting(false);
    }
  };

  const cancelDeleteProduct = () => setConfirmDeleteOpen(false);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    setFormError("");

    if (allImages.length < 1) {
      showError("Tilføj mindst ét billede (maks 6)");
      setSubmitting(false);
      return;
    }

    // Validation
    if (!editForm.name || !editForm.name.trim()) {
      showError("Navn er påkrævet");
      setSubmitting(false);
      return;
    }

    if (!editForm.description || !editForm.description.trim()) {
      showError("Beskrivelse er påkrævet");
      setSubmitting(false);
      return;
    }

    const validPrices = editForm.price_points.filter((p) => p);
    if (!validPrices || validPrices.length === 0) {
      showError("Mindst ét prispunkt er påkrævet");
      setSubmitting(false);
      return;
    }

    if (!editForm.events || editForm.events.length === 0) {
      showError("Mindst én anledning er påkrævet");
      setSubmitting(false);
      return;
    }

    try {
      // Create FormData for multipart upload
      const formData = new FormData();
      formData.append("name", editForm.name);
      formData.append("description", editForm.description);
      formData.append("price_points", JSON.stringify(validPrices));
      formData.append("events", JSON.stringify(editForm.events));
      formData.append("added_product", JSON.stringify(editForm.added_product));
      formData.append("multiplePurchase", editForm.multiplePurchase);

      // Separate existing and new images
      const existingUrls = allImages
        .filter((img) => !img.isNew)
        .map((img) => img.originalUrl);

      // Append existing images to keep
      formData.append("keep_images", JSON.stringify(existingUrls));

      // Append new image files only
      allImages.forEach((img) => {
        if (img.isNew && img.file) {
          formData.append("images", img.file);
        }
      });

      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: "PUT",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Kunne ikke opdatere produkt");
      }

      await res.json();
      setFormError("");
      setMessage("Produkt opdateret");
      scrollToTop();
      setTimeout(() => {
        router.push("/products");
      }, 800);
    } catch (err) {
      showError(err.message || "Fejl ved opdatering af produkt");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section id='display-product-section'>
        <p style={{ textAlign: "center" }}>Indlæser...</p>
      </section>
    );
  }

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
        message='Ændringer går tabt, hvis du går tilbage nu.'
        confirmLabel='Gå tilbage'
        cancelLabel='Bliv'
        onConfirm={confirmBackNavigation}
        onCancel={cancelBackNavigation}
      />

      <ConfirmModal
        open={confirmDeleteOpen}
        title='Slet produkt?'
        message='Dette kan ikke fortrydes. Produktet og alle dets billeder vil blive slettet permanent.'
        confirmLabel='Slet'
        cancelLabel='Annuller'
        onConfirm={confirmDeleteProduct}
        onCancel={cancelDeleteProduct}
        isDangerous={true}
      />

      <h1>Rediger produkt</h1>

      {message && <p className='success'>{message}</p>}
      {formError && <p className='error'>{formError}</p>}

      <form onSubmit={handleEditSubmit} className='form-layout'>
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

            {allImages.length > 0 && (
              <ul className='preview-grid'>
                {allImages.map((img) => (
                  <li key={img.id} className='preview-card'>
                    <button
                      type='button'
                      className='preview-button'
                      onClick={() => removeImage(img.id)}
                      aria-label={`Fjern billede`}
                      title={img.isNew ? "Nyt billede" : "Eksisterende billede"}
                    >
                      <img src={img.src} alt={`Billede`} />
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
                value={editForm.name}
                onChange={handleEditChange}
                required
              />
            </div>

            <div className='form-group'>
              <label htmlFor='description'>Beskrivelse</label>
              <textarea
                id='description'
                name='description'
                value={editForm.description}
                onChange={handleEditChange}
                rows={4}
              />
            </div>

            <div className='form-group'>
              <label>Prispunkter</label>
              <div className='price-points'>
                {editForm.price_points.map((price, idx) => (
                  <div key={idx} className='price-row'>
                    <input
                      type='number'
                      value={price}
                      onChange={(e) => handlePriceChange(idx, e.target.value)}
                      placeholder='Pris'
                      min='0'
                    />
                    {editForm.price_points.length > 1 && (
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
                  checked={editForm.multiplePurchase}
                  onChange={(e) =>
                    setEditForm((prev) => ({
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
                          checked={editForm.events.includes(event)}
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
            <label>Produkter til tilkøb</label>
            <input
              type='text'
              placeholder='Søg efter produktnavn...'
              value={productSearchTerm}
              onChange={(e) => {
                setProductSearchTerm(e.target.value);
                setProductPage(1);
              }}
              style={{
                width: "100%",
                padding: "0.65rem 0.9rem",
                borderRadius: "0.6rem",
                border: `2px solid ${interactable.btn_main}`,
                fontSize: "1rem",
                marginBottom: "0.5rem",
              }}
            />
            {(() => {
              const { paginatedProducts, totalPages, filteredCount } =
                getFilteredProducts();
              return (
                <>
                  {filteredCount === 0 ? (
                    <p>Ingen andre produkter fundet</p>
                  ) : (
                    <>
                      <ul className='product-list'>
                        {paginatedProducts.map((product) => (
                          <li key={product.id} className='product-checkbox'>
                            <label>
                              <input
                                type='checkbox'
                                checked={editForm.added_product.includes(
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
                            style={{
                              padding: "0.5rem 1rem",
                              borderRadius: "0.4rem",
                              border: "none",
                              background:
                                productPage === 1
                                  ? "#ccc"
                                  : interactable.btn_main,
                              color: "white",
                              cursor: productPage === 1 ? "default" : "pointer",
                              fontSize: "0.9rem",
                            }}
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
                            style={{
                              padding: "0.5rem 1rem",
                              borderRadius: "0.4rem",
                              border: "none",
                              background:
                                productPage === totalPages
                                  ? "#ccc"
                                  : interactable.btn_main,
                              color: "white",
                              cursor:
                                productPage === totalPages
                                  ? "default"
                                  : "pointer",
                              fontSize: "0.9rem",
                            }}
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

        <div id='edit-product-actions'>
          <button type='submit' disabled={submitting} className='btn-submit'>
            {submitting ? "Gemmer..." : "Gem ændringer"}
          </button>

          <button
            type='button'
            onClick={() => setConfirmDeleteOpen(true)}
            disabled={submitting}
            className='btn-delete'
          >
            Slet produkt
          </button>
        </div>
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
        #edit-product-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          align-items: center;
          flex-wrap: nowrap;
          flex-direction: row;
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
        }
        .btn-delete {
          width: fit-content;
          margin: 0 auto;
          padding: 0.6rem 1.5rem;
          border: 2px solid ${errorColors.errorBackground};
          border-radius: 500px;
          background-color: ${errorColors.errorBackground};
          color: ${text.altTextColors};
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .btn-delete:hover {
          background-color: ${errorColors.errorHover} !important;
          border-color: ${errorColors.errorHover};
          color: white;
        }
        .btn-delete:disabled {
          opacity: 0.5;
          cursor: not-allowed;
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
        .checkbox-group,
        .product-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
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
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: normal;
          color: ${text.textColors};
        }
        .checkbox-label-inline {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: normal;
          color: ${text.textColors};
          cursor: pointer;
          padding: 0.75rem 1rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.6rem;
          background: ${backgroundColors.whiteBackground};
          transition: 250ms ease;
        }
        .checkbox-label-inline:hover {
          border-color: ${interactable.btn_hover};
          background: ${backgroundColors.LightBackground};
        }
        .checkbox-label-inline input {
          cursor: pointer;
          width: 20px;
          height: 20px;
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
          box-shadow: 0 12px 20px rgba(0, 0, 0, 0.05);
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
      `}</style>
    </section>
  );
}
