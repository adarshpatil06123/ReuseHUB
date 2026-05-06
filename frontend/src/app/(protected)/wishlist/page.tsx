"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest, appRequest } from "@/lib/api";
import { CATEGORY_OPTIONS } from "@/lib/categories";

type ListingResponse = {
  id: number;
  userId: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  listingType: string;
  price: number | null;
  status: string;
  imageUrls: string[];
  createdAt: string;
};

type WishlistItemResponse = {
  id: number;
  listing: ListingResponse;
  savedAt: string;
};

type WishlistCard = {
  id: number;
  title: string;
  priceLabel: string;
  categoryLabel: string;
  savedLabel: string;
  mediaClass: string;
  imageUrl?: string;
  badge?: string;
};


const mediaPalette = [
  "media-sand",
  "media-clay",
  "media-brass",
  "media-linen",
  "media-slate"
];

const formatSavedLabel = (savedAt: string) => {
  const savedDate = new Date(savedAt);
  const today = new Date();
  const diff = Math.floor((today.getTime() - savedDate.getTime()) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  return savedDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const formatCategoryLabel = (value: string) => {
  return value
    .toLowerCase()
    .split(/[_\s]+/)
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItemResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Saved Items");
  const [sortBy, setSortBy] = useState("Date Added");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const isSavedItems = activeTab === "Saved Items";

  useEffect(() => {
    let mounted = true;
    appRequest<WishlistItemResponse[]>("/api/wishlist")
      .then((data) => {
        if (!mounted) return;
        setItems(data);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setItems([]);
        setError(err instanceof Error ? err.message : "Unable to load wishlist");
      });

    return () => {
      mounted = false;
    };
  }, []);

  const categoryOptions = useMemo(() => {
    const wishlistCategories = new Set(items.map((item) => item.listing.category));
    return CATEGORY_OPTIONS.filter((option) => wishlistCategories.has(option.value));
  }, [items]);

  const filteredItems = useMemo(() => {
    const filtered = selectedCategories.length === 0
      ? items
      : items.filter((item) => selectedCategories.includes(item.listing.category));

    const sorted = [...filtered];
    if (sortBy === "Price: Low to High") {
      sorted.sort((a, b) => (a.listing.price ?? 0) - (b.listing.price ?? 0));
    } else if (sortBy === "Price: High to Low") {
      sorted.sort((a, b) => (b.listing.price ?? 0) - (a.listing.price ?? 0));
    } else if (sortBy === "Newest") {
      sorted.sort((a, b) => new Date(b.listing.createdAt).getTime() - new Date(a.listing.createdAt).getTime());
    } else {
      sorted.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
    }

    return sorted;
  }, [items, selectedCategories, sortBy]);

  const cards = useMemo<WishlistCard[]>(() => {
    return filteredItems.map((item, index) => {
      const listing = item.listing;
      const priceLabel = listing.price !== null
        ? `₹${listing.price.toLocaleString()}`
        : listing.listingType === "SWAP"
        ? "Trade"
        : "Free";
      const categoryLabel = formatCategoryLabel(listing.category);
      const savedLabel = formatSavedLabel(item.savedAt);
      const imageUrl = listing.imageUrls?.[0];
      const mediaClass = imageUrl
        ? "wishlist-media photo"
        : `wishlist-media ${mediaPalette[index % mediaPalette.length]}`;
      const badge = index === 0 ? "FEATURED" : undefined;
      return {
        id: listing.id,
        title: listing.title,
        priceLabel,
        categoryLabel,
        savedLabel,
        mediaClass,
        imageUrl,
        badge
      };
    });
  }, [filteredItems]);

  const toggleCategory = (value: string) => {
    setSelectedCategories((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const removeItem = async (listingId: number) => {
    try {
      await appRequest<void>(`/api/wishlist/${listingId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item.listing.id !== listingId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove item");
    }
  };

  return (
    <div className="home wishlist-page">
      <main className="page">
        <div className="breadcrumb">Home / My Wishlist</div>
        <div className="wishlist-header">
          <div>
            <h1>Wishlist</h1>
            <p>Track saved items, spot new finds, and measure impact.</p>
          </div>
          <div className="wishlist-tabs" role="tablist">
            <button
              className={`wishlist-tab ${activeTab === "Saved Items" ? "active" : ""}`}
              type="button"
              onClick={() => setActiveTab("Saved Items")}
            >
              Saved Items ({items.length})
            </button>
            <button
              className={`wishlist-tab ${activeTab === "Saved Searches" ? "active" : ""}`}
              type="button"
              onClick={() => setActiveTab("Saved Searches")}
            >
              Saved Searches (0)
            </button>
          </div>
        </div>

        <div className="wishlist-layout">
          <aside className="wishlist-filters">
            <div className="filter-block">
              <h3>Filters</h3>
              <span className="filter-sub">Sort by</span>
              <select
                className="filter-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option>Date Added</option>
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>

            <div className="filter-block">
              <span className="filter-sub">Categories</span>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={selectedCategories.length === 0}
                  onChange={() => setSelectedCategories([])}
                />
                All
              </label>
              {categoryOptions.map((category) => (
                <label className="filter-option" key={category.value}>
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.value)}
                    onChange={() => toggleCategory(category.value)}
                  />
                  {category.label}
                </label>
              ))}
            </div>

            <div className="wishlist-impact">
              <div className="impact-head">
                <span className="impact-dot" />
                <strong>Wishlist Impact</strong>
              </div>
              <p>
                You have saved {filteredItems.length} item{filteredItems.length === 1 ? "" : "s"}.
              </p>
              <div className="impact-meter">
                <span />
              </div>
            </div>
          </aside>

          <section className="wishlist-grid" aria-label="Saved items">
            {error ? <div className="error">{error}</div> : null}
            {isSavedItems ? (
              cards.map((card) => (
                <article className="wishlist-card" key={card.id}>
                  <div
                    className={card.mediaClass}
                    style={card.imageUrl ? { backgroundImage: `url(${card.imageUrl})` } : undefined}
                  >
                    {card.badge ? <span className="wishlist-badge">{card.badge}</span> : null}
                    <button
                      className="wishlist-heart"
                      type="button"
                      aria-label="Remove from wishlist"
                      onClick={() => removeItem(card.id)}
                    >
                      <span aria-hidden="true">&#9825;</span>
                    </button>
                  </div>
                  <div className="wishlist-body">
                    <div className="wishlist-price">{card.priceLabel}</div>
                    <h3>{card.title}</h3>
                    <div className="wishlist-meta">
                      <span>{card.categoryLabel}</span>
                      <span>{card.savedLabel}</span>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="wishlist-empty">
                Save your favorite searches to get alerts the moment something matches.
              </div>
            )}
          </section>
        </div>

        
      </main>

      <footer className="footer" id="community">
        <div>
          <h3>ReuseHub</h3>
          <p>The global marketplace for pre-loved sustainable goods.</p>
        </div>
        <div>
          <h4>Sustain</h4>
          <a href="#">Carbon Tracking</a>
          <a href="#">Impact Report</a>
          <a href="#">Seller Ethics</a>
        </div>
        <div>
          <h4>Community</h4>
          <a href="#">Blog</a>
          <a href="#">Events</a>
          <a href="#">Success Stories</a>
        </div>
        <div>
          <h4>Help</h4>
          <a href="#">Center</a>
          <a href="#">Trust &amp; Safety</a>
          <a href="#">Policy</a>
        </div>
      </footer>
    </div>
  );
}
