"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

type ListingDetail = {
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

const fallbackDetail: ListingDetail = {
  id: 0,
  title: "Premium Ergonomic Split Keyboard",
  description:
    "Meticulously maintained mechanical keyboard designed for maximum wrist comfort. This unit was used for only 3 months in a smoke-free home office environment. Switching back to a laptop-only setup for travel.",
  category: "ELECTRONICS",
  condition: "LIKE_NEW",
  listingType: "SWAP",
  price: "$145.00",
  status: "ACTIVE",
  imageUrls: []
};

export default function ListingDetailPage({ params }: { params: { id: string } }) {
  const [detail, setDetail] = useState<ListingDetail>(fallbackDetail);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    apiRequest<ListingDetail>(`/listings/${params.id}`)
      .then((data) => {
        if (!mounted) return;
        setDetail(data);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Request failed");
        setDetail(fallbackDetail);
      });
    return () => {
      mounted = false;
    };
  }, [params.id]);

  const priceLabel = useMemo(() => {
    if (detail.listingType === "SWAP") return "Available for Swap";
    if (detail.listingType === "DONATE") return "Free";
    return detail.price ?? "$0";
  }, [detail.listingType, detail.price]);

  return (
    <div className="home detail-page">
      <header className="topbar">
        <Link className="logo" href="/">
          ReuseHub
        </Link>
        <nav className="nav">
          <Link href="/marketplace" className="active">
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
            <input placeholder="Search marketplace..." />
          </div>
          <Link className="logout-link" href="/logout">
            Logout
          </Link>
          <Link className="avatar" href="/profile">A</Link>
        </div>
      </header>

      <main className="page detail">
        <div className="breadcrumb">Marketplace / Tech & Electronics / {detail.title}</div>

        {error ? <div className="error">Request failed</div> : null}

        <section className="detail-grid">
          <div className="detail-gallery">
            <div className="detail-main" />
            <div className="detail-thumbs">
              <div className="thumb active" />
              <div className="thumb" />
              <div className="thumb" />
              <div className="thumb" />
              <div className="thumb more">+2 More</div>
            </div>
            <h1>{detail.title}</h1>
            <p className="detail-desc">{detail.description}</p>

            <div className="detail-panels">
              <div className="panel">
                <h4>Condition Report</h4>
                <ul>
                  <li>Overall State: Like New</li>
                  <li>Functional: 100% Tested</li>
                  <li>Original Packaging: Included</li>
                  <li>Wear & Tear: Minimal shine on "E" key</li>
                </ul>
              </div>
              <div className="panel">
                <h4>Specifications</h4>
                <ul>
                  <li>Switch Type: Cherry MX Brown</li>
                  <li>Connectivity: USB-C / Bluetooth 5.0</li>
                  <li>Battery Life: ~2 Weeks</li>
                  <li>Layout: ANSI (US)</li>
                </ul>
              </div>
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="purchase-card">
              <div className="price-row">
                <span className="price">{detail.price ?? "$145.00"}</span>
                <span className="strike">$220.00</span>
              </div>
              <p className="availability">{priceLabel}</p>
              <button className="btn primary full">Buy Now</button>
              <button className="btn ghost full">Request Swap</button>
              <Link className="btn ghost full" href={`/marketplace/${detail.id}/chat`}>
                Message Seller
              </Link>
              <p className="protect">Purchase protection active</p>
            </div>

            <div className="seller-card">
              <div className="seller">
                <div className="avatar">A</div>
                <div>
                  <strong>Alex Rivero</strong>
                  <div className="rating">★ 4.9 (124 reviews)</div>
                </div>
                <span className="score">94</span>
              </div>
              <button className="btn ghost full">View Public Profile</button>
            </div>

            <div className="location-card">
              <strong>Location</strong>
              <p>Austin, TX</p>
              <span>Ships within 24 hours</span>
            </div>
          </aside>
        </section>

        <section className="similar">
          <div className="section-head">
            <div>
              <h2>Similar items you might like</h2>
              <p className="muted">Curation based on your interest in Sustainable Tech</p>
            </div>
            <a className="link" href="#marketplace">View all →</a>
          </div>
          <div className="listing-grid">
            {["Refurbished Ultrabook Pro", "Hi-Fi Noise Cancelling Pods", "27\" 4K Sustainable Display", "Echo Series Smartwatch"].map((item) => (
              <article className="listing-card" key={item}>
                <div className="img-card" />
                <div className="listing-body">
                  <h3>{item}</h3>
                  <p>$85.00</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <h3>ReuseHub</h3>
          <p>Promoting circularity and campus sustainability through sharing.</p>
        </div>
        <div>
          <h4>Marketplace</h4>
          <a href="#">Sustainability Report</a>
          <a href="#">Ethical Guidelines</a>
        </div>
        <div>
          <h4>Community</h4>
          <a href="#">Community Forum</a>
          <a href="#">Help Center</a>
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
