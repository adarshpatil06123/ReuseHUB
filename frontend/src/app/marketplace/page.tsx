"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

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

  useEffect(() => {
    let mounted = true;
    apiRequest<Listing[]>("/listings")
      .then((data) => {
        if (!mounted) return;
        setListings(data);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load listings");
        setListings(fallbackListings);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const statsLabel = useMemo(() => {
    return `${listings.length.toLocaleString()} pre-loved items looking for a new home.`;
  }, [listings.length]);

  return (
    <div className="home">
      <header className="topbar">
        <Link className="logo" href="/">
          ReuseHub
        </Link>
        <nav className="nav">
          <Link className="active" href="/marketplace">
            Marketplace
          </Link>
          <Link href="/wishlist">Wishlist</Link>
          <a href="#community">Community</a>
          <Link href="/dashboard">Dashboard Overview</Link>
        </nav>
        <div className="topbar-actions">
          <div className="search">
            <span className="search-icon" aria-hidden>
              Search
            </span>
            <input placeholder="Search marketplace..." />
          </div>
          <Link className="logout-link" href="/logout">
            Logout
          </Link>
          <Link className="avatar" href="/profile">A</Link>
        </div>
      </header>

      <main className="page marketplace">
        <aside className="filters">
          <h3>Category</h3>
          <label><input type="checkbox" defaultChecked /> Electronics</label>
          <label><input type="checkbox" /> Furniture</label>
          <label><input type="checkbox" /> Books</label>
          <label><input type="checkbox" /> Clothing</label>
          <label><input type="checkbox" /> Kitchenware</label>

          <h3>Price range</h3>
          <div className="range">
            <span>$0</span>
            <input type="range" min="0" max="500" defaultValue="250" />
            <span>$500+</span>
          </div>

          <h3>Condition</h3>
          <div className="pill-row">
            <span className="pill-btn">New</span>
            <span className="pill-btn">Good</span>
            <span className="pill-btn">Fair</span>
          </div>

          <h3>Location</h3>
          <select>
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
              <select>
                <option>Newest First</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>

          {error ? <div className="error">{error}</div> : null}

          <div className="market-grid">
            {listings.map((listing) => (
              <article className="market-card" key={listing.id}>
                <div className="market-media">
                  <span className="tag">
                    {listing.listingType === "DONATE" ? "FREE" : listing.listingType}
                  </span>
                </div>
                <div className="market-body">
                  <div>
                    <h3>{listing.title}</h3>
                    <p>{listing.category}</p>
                  </div>
                  <span className="price">
                    {listing.price ?? (listing.listingType === "SWAP" ? "Trade" : "Free")}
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
