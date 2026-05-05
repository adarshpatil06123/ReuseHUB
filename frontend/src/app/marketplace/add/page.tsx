"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

type ListingPayload = {
  title: string;
  description: string;
  category: string;
  condition: string;
  listingType: string;
  price: number | null;
  imageUrls: string[];
};

const categoryOptions = [
  { value: "ELECTRONICS", label: "Electronics" },
  { value: "FURNITURE", label: "Furniture" },
  { value: "BOOKS", label: "Books" },
  { value: "ACCESSORIES", label: "Accessories" },
  { value: "OTHER", label: "Other" }
];

const conditionOptions = [
  { value: "NEW", label: "Brand New" },
  { value: "LIKE_NEW", label: "Like New" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" }
];

const pickupOptions = [
  "Weekday Mornings (8-10am)",
  "Weekday Afternoons (12-3pm)",
  "Weekday Evenings (5-8pm)",
  "Weekend Mornings (9-12am)",
  "Weekend Afternoons (1-4pm)"
];

export default function AddItemPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("ELECTRONICS");
  const [condition, setCondition] = useState("NEW");
  const [listingType, setListingType] = useState("SELL");
  const [price, setPrice] = useState("0");
  const [imageUrl, setImageUrl] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [location, setLocation] = useState("Main Library Plaza");
  const [pickup, setPickup] = useState(pickupOptions[0]);
  const [openToOffers, setOpenToOffers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canAddImage = imageUrls.length < 5 && imageUrl.trim().length > 0;

  const impactLabel = useMemo(() => {
    if (listingType === "DONATE") return "+180 pts";
    if (listingType === "SWAP") return "+165 pts";
    return "+150 pts";
  }, [listingType]);

  const carbonLabel = useMemo(() => {
    if (category === "FURNITURE") return "~6.2 kg";
    if (category === "ELECTRONICS") return "~4.2 kg";
    if (category === "BOOKS") return "~2.1 kg";
    return "~3.4 kg";
  }, [category]);

  const handleAddImage = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed || imageUrls.length >= 5) return;
    setImageUrls((prev) => [...prev, trimmed]);
    setImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const numericPrice = listingType === "SELL" ? Number(price || 0) : null;
      const payload: ListingPayload = {
        title: title.trim(),
        description: description.trim(),
        category,
        condition,
        listingType,
        price: listingType === "SELL" ? numericPrice : null,
        imageUrls
      };

      await apiRequest("/listings", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setSuccess("Listing created successfully.");
      setTitle("");
      setDescription("");
      setPrice("0");
      setImageUrls([]);
      setImageUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create listing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="home add-item-page">
      <header className="topbar">
        <Link className="logo" href="/">
          ReuseHub
        </Link>
        <nav className="nav">
          <Link className="active" href="/marketplace">
            Marketplace
          </Link>
          <a href="#wishlist">Wishlist</a>
          <a href="#community">Community</a>
          <Link href="/dashboard">Dashboard Overview</Link>
        </nav>
        <div className="topbar-actions">
          <div className="search">
            <span className="search-icon" aria-hidden>
              Search
            </span>
            <input placeholder="Search eco-goods..." />
          </div>
          <button className="icon-btn" aria-label="Cart">
            C
          </button>
          <Link className="logout-link" href="/logout">
            Logout
          </Link>
          <Link className="avatar" href="/profile">A</Link>
        </div>
      </header>

      <main className="page add-item-shell">
        <section className="add-item-header">
          <span className="section-kicker">Circularity Hub</span>
          <h1>Add New Item</h1>
          <p>
            Give your pre-loved belongings a second life. List your items for
            sell, swap, or donation and earn impact points.
          </p>
        </section>

        <div className="add-item-grid">
          <div className="add-item-form">
            <section className="form-card">
              <div className="form-card-title">
                <span className="step-badge">1</span>
                <div>
                  <h3>Visual Gallery</h3>
                  <p>Max 5 photos</p>
                </div>
              </div>
              <div className="gallery-grid">
                <div className="upload-card">
                  <div className="upload-icon">+</div>
                  <strong>Drag & Drop or Click</strong>
                  <span>PNG, JPG up to 10MB</span>
                </div>
                {Array.from({ length: 2 }).map((_, index) => (
                  <div
                    key={`preview-${index}`}
                    className={`preview-card ${index === 0 ? "dark" : "light"}`}
                  />
                ))}
              </div>
              <div className="image-url-row">
                <input
                  placeholder="Paste image URL to preview"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                />
                <button className="btn ghost" onClick={handleAddImage} disabled={!canAddImage}>
                  Add
                </button>
              </div>
              {imageUrls.length ? (
                <div className="image-pill-row">
                  {imageUrls.map((url, index) => (
                    <button key={url} className="image-pill" onClick={() => handleRemoveImage(index)}>
                      {`Image ${index + 1}`} x
                    </button>
                  ))}
                </div>
              ) : null}
            </section>

            <section className="form-card">
              <div className="form-card-title">
                <span className="step-badge">2</span>
                <div>
                  <h3>Essential Details</h3>
                  <p>Tell buyers why it matters.</p>
                </div>
              </div>
              <div className="field-row">
                <label>Item Title</label>
                <input
                  placeholder="e.g., Ergonomic Office Chair"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </div>
              <div className="field-split">
                <div className="field-row">
                  <label>Category</label>
                  <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    {categoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field-row">
                  <label>Condition</label>
                  <select value={condition} onChange={(event) => setCondition(event.target.value)}>
                    {conditionOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field-row">
                <label>Description</label>
                <textarea
                  placeholder="Tell the community why this item is great."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>
            </section>

            <section className="form-card">
              <div className="form-card-title">
                <span className="step-badge">3</span>
                <div>
                  <h3>Transaction Type</h3>
                  <p>Choose how you want to list.</p>
                </div>
              </div>
              <div className="type-grid">
                {["SELL", "SWAP", "DONATE"].map((type) => (
                  <button
                    key={type}
                    className={`type-card ${listingType === type ? "active" : ""}`}
                    onClick={() => setListingType(type)}
                  >
                    <strong>{type === "SELL" ? "Sell" : type === "SWAP" ? "Swap" : "Donate"}</strong>
                    <span>
                      {type === "SELL"
                        ? "Set a fixed price"
                        : type === "SWAP"
                        ? "Exchange for items"
                        : "Free for the community"}
                    </span>
                  </button>
                ))}
              </div>
              <div className="price-row">
                <div className="price-input">
                  <span>$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    disabled={listingType !== "SELL"}
                  />
                </div>
                <label className={`offer-toggle ${openToOffers ? "active" : ""}`}>
                  <input
                    type="checkbox"
                    checked={openToOffers}
                    onChange={() => setOpenToOffers((prev) => !prev)}
                  />
                  Open to Offers
                </label>
              </div>
            </section>

            <section className="form-card">
              <div className="form-card-title">
                <span className="step-badge">4</span>
                <div>
                  <h3>Logistics</h3>
                  <p>Set your meetup preferences.</p>
                </div>
              </div>
              <div className="field-split">
                <div className="field-row">
                  <label>Campus Hub Location</label>
                  <select value={location} onChange={(event) => setLocation(event.target.value)}>
                    <option>Main Library Plaza</option>
                    <option>Student Union Atrium</option>
                    <option>North Gate Commons</option>
                  </select>
                </div>
                <div className="field-row">
                  <label>Preferred Pickup Time</label>
                  <select value={pickup} onChange={(event) => setPickup(event.target.value)}>
                    {pickupOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {error ? <div className="error">{error}</div> : null}
            {success ? <div className="success">{success}</div> : null}

            <div className="form-actions">
              <button className="btn ghost">Save Draft</button>
              <button className="btn primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Listing..." : "List Item Now"}
              </button>
            </div>
          </div>

          <aside className="add-item-sidebar">
            <div className="impact-preview">
              <h4>Impact Preview</h4>
              <p>
                By listing this item, you're contributing to the circular
                economy.
              </p>
              <div className="impact-metric">
                <span>Carbon Saved</span>
                <strong>{carbonLabel}</strong>
              </div>
              <div className="impact-metric">
                <span>Eco Points</span>
                <strong>{impactLabel}</strong>
              </div>
              <p className="impact-footnote">
                Your listing helps avoid the manufacturing of a new item, reducing
                global water use by ~40L on average.
              </p>
            </div>

            <div className="quality-card">
              <h4>Quick Quality Check</h4>
              <ul>
                <li>High-quality photos in natural light increase sales by 40%.</li>
                <li>Honest condition descriptions build community trust.</li>
                <li>Mention if original packaging or accessories are included.</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <footer className="footer">
        <div>
          <h3>ReuseHub</h3>
          <p>Circularity for a Greener Planet.</p>
        </div>
        <div>
          <h4>Resources</h4>
          <a href="#">Sustainability Report</a>
          <a href="#">Ethical Guidelines</a>
        </div>
        <div>
          <h4>Community</h4>
          <a href="#">Community Forum</a>
          <a href="#">Help Center</a>
        </div>
        <div>
          <h4>Impact</h4>
          <a href="#">Carbon Credits</a>
        </div>
      </footer>
    </div>
  );
}
