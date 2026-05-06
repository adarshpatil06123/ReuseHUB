"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest, appRequest } from "@/lib/api";
import { CATEGORY_OPTIONS } from "@/lib/categories";

type Listing = {
  id: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  listingType: string;
  price: string | null;
  status: string;
  imageUrls: string[];
};

type WishlistItemResponse = {
  id: number;
  listing: {
    id: number;
  };
  savedAt: string;
};


const conditionOptions = ["New", "Good", "Fair"] as const;

const fallbackListings: Listing[] = [
  {
    id: 1,
    title: "Sony WH-1000XM4",
    description: "Noise canceling, great for study sessions.",
    category: "ELECTRONICS",
    condition: "GOOD",
    listingType: "SELL",
    price: "$145",
    status: "ACTIVE",
    imageUrls: []
  },
  {
    id: 2,
    title: "Philosophy Book Set",
    description: "Clean set of core texts.",
    category: "BOOKS",
    condition: "FAIR",
    listingType: "SWAP",
    price: null,
    status: "ACTIVE",
    imageUrls: []
  },
  {
    id: 3,
    title: "Ergonomic Office Chair",
    description: "Adjustable height and lumbar support.",
    category: "FURNITURE",
    condition: "LIKE_NEW",
    listingType: "DONATE",
    price: "$0",
    status: "ACTIVE",
    imageUrls: []
  },
  {
    id: 4,
    title: "Electric Kettle",
    description: "1.5L kettle, quick boil.",
    category: "KITCHENWARE",
    condition: "NEW",
    listingType: "SELL",
    price: "$20",
    status: "ACTIVE",
    imageUrls: []
  },
  {
    id: 5,
    title: "Dell XPS 13",
    description: "Great battery life and screen.",
    category: "ELECTRONICS",
    condition: "GOOD",
    listingType: "SELL",
    price: "$650",
    status: "ACTIVE",
    imageUrls: []
  },
  {
    id: 6,
    title: "Pots & Pans Set",
    description: "Complete set for a dorm kitchen.",
    category: "KITCHENWARE",
    condition: "FAIR",
    listingType: "SWAP",
    price: null,
    status: "ACTIVE",
    imageUrls: []
  }
];

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>(fallbackListings);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [priceMax, setPriceMax] = useState(0);
  const [location, setLocation] = useState("North Campus");
  const [sortBy, setSortBy] = useState("Newest First");
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set());
  const [wishlistBusyIds, setWishlistBusyIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    let mounted = true;
    apiRequest<Listing[]>("/listings")
      .then((data) => {
        if (!mounted) return;
        setListings(data);
        const maxPrice = data.reduce((acc, listing) => {
          const numericPrice = Number(String(listing.price || "0").replace(/[^0-9.]/g, ""));
          if (Number.isNaN(numericPrice)) return acc;
          return Math.max(acc, numericPrice);
        }, 0);
        setPriceMax(maxPrice || 0);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load listings");
        setListings(fallbackListings);
        setPriceMax(500);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    appRequest<WishlistItemResponse[]>("/api/wishlist")
      .then((data) => {
        if (!mounted) return;
        setWishlistIds(new Set(data.map((item) => item.listing.id)));
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Unable to load wishlist");
        setWishlistIds(new Set());
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredListings = useMemo(() => {
    const conditionMap: Record<string, string[]> = {
      New: ["NEW", "LIKE_NEW"],
      Good: ["GOOD"],
      Fair: ["FAIR"]
    };

    const filtered = listings.filter((listing) => {
      const matchesCategory =
        selectedCategories.length === 0 || selectedCategories.includes(listing.category);

      const matchesCondition =
        selectedConditions.length === 0 ||
        selectedConditions.some((condition) =>
          conditionMap[condition]?.includes(listing.condition)
        );

      const numericPrice = Number(String(listing.price || "0").replace(/[^0-9.]/g, ""));
      const priceValue = Number.isNaN(numericPrice) ? 0 : numericPrice;
      const matchesPrice = priceValue <= priceMax;

      return matchesCategory && matchesCondition && matchesPrice;
    });

    const toPrice = (listing: Listing) => {
      const numericPrice = Number(String(listing.price || "0").replace(/[^0-9.]/g, ""));
      return Number.isNaN(numericPrice) ? 0 : numericPrice;
    };

    const sorted = [...filtered];
    if (sortBy === "Price: Low to High") {
      sorted.sort((a, b) => toPrice(a) - toPrice(b));
    } else if (sortBy === "Price: High to Low") {
      sorted.sort((a, b) => toPrice(b) - toPrice(a));
    } else if (sortBy === "Newest First") {
      sorted.sort((a, b) => b.id - a.id);
    }

    return sorted;
  }, [listings, selectedCategories, selectedConditions, priceMax, sortBy]);

  const statsLabel = useMemo(() => {
    return `${filteredListings.length.toLocaleString()} pre-loved items looking for a new home.`;
  }, [filteredListings.length]);

  const toggleCategory = (value: string) => {
    setSelectedCategories((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const toggleCondition = (value: string) => {
    setSelectedConditions((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const formatPrice = (price: string | null, listingType: string) => {
    if (listingType === "SWAP") return "Trade";
    if (listingType === "DONATE") return "Free";
    const numericPrice = Number(String(price || "0").replace(/[^0-9.]/g, ""));
    if (Number.isNaN(numericPrice)) return "₹0";
    return `₹${numericPrice.toLocaleString()}`;
  };

  const toggleWishlist = async (listingId: number) => {
    if (wishlistBusyIds.has(listingId)) return;
    setWishlistBusyIds((prev) => new Set(prev).add(listingId));
    const isSaved = wishlistIds.has(listingId);

    try {
      if (isSaved) {
        await appRequest<void>(`/api/wishlist/${listingId}`, { method: "DELETE" });
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(listingId);
          return next;
        });
      } else {
        await appRequest<WishlistItemResponse>(`/api/wishlist/${listingId}`, { method: "POST" });
        setWishlistIds((prev) => new Set(prev).add(listingId));
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wishlist update failed");
    } finally {
      setWishlistBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(listingId);
        return next;
      });
    }
  };

  const clearWishlist = async () => {
    try {
      await appRequest<void>("/api/wishlist", { method: "DELETE" });
      setWishlistIds(new Set());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wishlist update failed");
    }
  };

  return (
    <div className="home">
      <main className="page marketplace">
        <aside className="filters">
          <h3>Category</h3>
          <label>
            <input
              type="checkbox"
              checked={selectedCategories.length === 0}
              onChange={() => setSelectedCategories([])}
            />
            All
          </label>
          {CATEGORY_OPTIONS.map((option) => (
            <label key={option.value}>
              <input
                type="checkbox"
                checked={selectedCategories.includes(option.value)}
                onChange={() => toggleCategory(option.value)}
              />
              {option.label}
            </label>
          ))}

          <h3>Price range</h3>
          <div className="range">
            <span>₹0</span>
            <input
              type="range"
              min="0"
              max="500"
              value={priceMax}
              onChange={(event) => setPriceMax(Number(event.target.value))}
            />
            <span>₹500+</span>
          </div>

          <h3>Condition</h3>
          <div className="pill-row">
            {conditionOptions.map((condition) => (
              <button
                key={condition}
                type="button"
                className={`pill-btn ${selectedConditions.includes(condition) ? "active" : ""}`}
                onClick={() => toggleCondition(condition)}
              >
                {condition}
              </button>
            ))}
          </div>

          <h3>Location</h3>
          <select value={location} onChange={(event) => setLocation(event.target.value)}>
            <option>North Campus</option>
            <option>South Campus</option>
            <option>East Campus</option>
          </select>

          <div className="impact-card">
            <h4>Impact Stats</h4>
            <p>Your campus has diverted 1.2 tons of waste this month.</p>
          </div>
        </aside>

        <section className="market-content">
          <div className="market-head">
            <div>
              <h1>Marketplace</h1>
              <p>{statsLabel}</p>
            </div>
            <div className="sort">
              <span>Sort by:</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option>Newest First</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
              <button
                className="btn ghost"
                type="button"
                onClick={clearWishlist}
                disabled={wishlistBusyIds.size > 0}
              >
                Clear wishlist
              </button>
            </div>
          </div>

          {error ? <div className="error">{error}</div> : null}

          <div className="market-grid">
            {filteredListings.map((listing) => (
              <article className="market-card" key={listing.id}>
                <div className="market-media">
                  <span className="tag">
                    {listing.listingType === "DONATE" ? "FREE" : listing.listingType}
                  </span>
                  <button
                    type="button"
                    className={`wishlist-heart ${wishlistIds.has(listing.id) ? "active" : ""}`}
                    onClick={() => toggleWishlist(listing.id)}
                    disabled={wishlistBusyIds.has(listing.id)}
                    aria-pressed={wishlistIds.has(listing.id)}
                    aria-label={
                      wishlistIds.has(listing.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                  >
                    ♥
                  </button>
                </div>
                <div className="market-body">
                  <div>
                    <h3>{listing.title}</h3>
                    <p>{listing.category}</p>
                  </div>
                  <span className="price">
                    {formatPrice(listing.price, listing.listingType)}
                  </span>
                </div>
                <div className="market-footer">
                  <span className="rating">★ 4.{listing.id % 3}</span>
                  <div className="actions">
                    <Link className="btn ghost" href={`/marketplace/${listing.id}`}>
                      Details
                    </Link>
                    <Link className="btn primary" href={`/marketplace/${listing.id}/chat`}>
                      Chat
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="pagination">
            <button className="btn ghost">Show More Items</button>
            <div className="page-numbers">1 2 3 ... 12</div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <h3>ReuseHub</h3>
          <p>Promoting circularity and campus sustainability through sharing.</p>
        </div>
        <div>
          <h4>Community</h4>
          <a href="#">Community Forum</a>
          <a href="#">Help Center</a>
          <a href="#">Ethical Guidelines</a>
        </div>
        <div>
          <h4>Impact</h4>
          <a href="#">Sustainability Report</a>
          <a href="#">Carbon Credits</a>
        </div>
        <div>
          <h4>Legal</h4>
          <a href="#">Terms of Service</a>
          <a href="#">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}
