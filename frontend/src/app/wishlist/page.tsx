"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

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
  location: string;
  savedLabel: string;
  mediaClass: string;
  imageUrl?: string;
  badge?: string;
};

const fallbackWishlist: WishlistItemResponse[] = [
  {
    id: 1,
    savedAt: new Date().toISOString(),
    listing: {
      id: 301,
      userId: 9,
      title: "Mid-Century Teak Frame - Handwoven Seat",
      description: "Warm teak frame with a handwoven seat.",
      category: "FURNITURE",
      condition: "GOOD",
      listingType: "SELL",
      price: 425,
      status: "ACTIVE",
      imageUrls: [],
      createdAt: new Date().toISOString()
    }
  },
  {
    id: 2,
    savedAt: new Date(Date.now() - 86400000).toISOString(),
    listing: {
      id: 302,
      userId: 12,
      title: "Organic Clay Vases (Set of 3)",
      description: "Soft matte clay tones for calm spaces.",
      category: "HOME",
      condition: "LIKE_NEW",
      listingType: "SELL",
      price: 85,
      status: "ACTIVE",
      imageUrls: [],
      createdAt: new Date().toISOString()
    }
  },
  {
    id: 3,
    savedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    listing: {
      id: 303,
      userId: 4,
      title: "Recycled Brass Pendant Light",
      description: "Warm brass finish with soft glow.",
      category: "LIGHTING",
      condition: "GOOD",
      listingType: "SELL",
      price: 150,
      status: "ACTIVE",
      imageUrls: [],
      createdAt: new Date().toISOString()
    }
  },
  {
    id: 4,
    savedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    listing: {
      id: 304,
      userId: 6,
      title: "Upcycled Linen Bedding Set (Queen)",
      description: "Soft linen with a gentle, lived-in feel.",
      category: "TEXTILES",
      condition: "GOOD",
      listingType: "SELL",
      price: 120,
      status: "ACTIVE",
      imageUrls: [],
      createdAt: new Date().toISOString()
    }
  }
];

const mediaPalette = [
  "media-sand",
  "media-clay",
  "media-brass",
  "media-linen",
  "media-slate"
];

const locationByCategory: Record<string, string> = {
  FURNITURE: "Brooklyn, NY",
  HOME: "Austin, TX",
  LIGHTING: "Portland, OR",
  TEXTILES: "San Francisco, CA",
  ACCESSORIES: "Seattle, WA",
  BOOKS: "Cambridge, MA",
  ELECTRONICS: "Boston, MA"
};

const formatSavedLabel = (savedAt: string) => {
  const savedDate = new Date(savedAt);
  const today = new Date();
  const diff = Math.floor((today.getTime() - savedDate.getTime()) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  return savedDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItemResponse[]>(fallbackWishlist);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Saved Items");
  const isSavedItems = activeTab === "Saved Items";

  useEffect(() => {
    let mounted = true;
    apiRequest<WishlistItemResponse[]>("/wishlist")
      .then((data) => {
        if (!mounted) return;
        setItems(data);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setItems(fallbackWishlist);
        setError(err instanceof Error ? err.message : "Unable to load wishlist");
      });

    return () => {
      mounted = false;
    };
  }, []);

  const cards = useMemo<WishlistCard[]>(() => {
    return items.map((item, index) => {
      const listing = item.listing;
      const priceLabel = listing.price !== null
        ? `$${listing.price.toLocaleString()}`
        : listing.listingType === "SWAP"
        ? "Trade"
        : "Free";
      const location = locationByCategory[listing.category] || "Campus District";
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
        location,
        savedLabel,
        mediaClass,
        imageUrl,
        badge
      };
    });
  }, [items]);

  const removeItem = async (listingId: number) => {
    try {
      await apiRequest<void>(`/wishlist/${listingId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item.listing.id !== listingId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove item");
    }
  };

  return (
    <div className="home wishlist-page">
      <header className="topbar">
        <Link className="logo" href="/">
          ReuseHub
        </Link>
        <nav className="nav">
          <Link href="/marketplace">Marketplace</Link>
          <Link className="active" href="/wishlist">
            Wishlist
          </Link>
          <a href="#community">Community</a>
          <Link href="/dashboard">Tracker</Link>
        </nav>
        <div className="topbar-actions">
          <div className="search">
            <span className="search-icon" aria-hidden>
              Search
            </span>
            <input placeholder="Find cars, furniture and more..." />
          </div>
          <button className="icon-btn" type="button" aria-label="Notifications">
            9
          </button>
          <button className="icon-btn" type="button" aria-label="Inbox">
            3
          </button>
          <Link className="avatar" href="/profile">
            A
          </Link>
          <Link className="btn primary" href="/marketplace/add">
            + Sell
          </Link>
        </div>
      </header>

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
              <select className="filter-select">
                <option>Date Added</option>
                <option>Newest</option>
                <option>Price: Low to High</option>
              </select>
            </div>

            <div className="filter-block">
              <span className="filter-sub">Categories</span>
              <label className="filter-option">
                <input type="checkbox" defaultChecked /> All
              </label>
              <label className="filter-option">
                <input type="checkbox" /> Furniture
              </label>
              <label className="filter-option">
                <input type="checkbox" /> Decor
              </label>
              <label className="filter-option">
                <input type="checkbox" /> Lighting
              </label>
            </div>

            <div className="wishlist-impact">
              <div className="impact-head">
                <span className="impact-dot" />
                <strong>Wishlist Impact</strong>
              </div>
              <p>
                Purchasing these saved items would save approximately 47kg of CO2 from the
                atmosphere.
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
                      <span>{card.location}</span>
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

        <section className="wishlist-trending" aria-label="Trending in your area">
          <div className="section-head">
            <div>
              <span className="section-kicker">Trending in your Area</span>
              <h2>Just in from nearby sellers</h2>
            </div>
            <a className="link" href="#">
              View All
            </a>
          </div>
          <div className="trending-grid">
            <article className="trend-card">
              <div className="trend-media media-sand" />
              <div>
                <strong>$55</strong>
                <p>Oak Side Table added by Elana</p>
                <span>2 mins ago</span>
              </div>
            </article>
            <article className="trend-card">
              <div className="trend-media media-slate" />
              <div>
                <strong>$25</strong>
                <p>Woven Placemats added by Julian</p>
                <span>15 mins ago</span>
              </div>
            </article>
          </div>
        </section>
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
