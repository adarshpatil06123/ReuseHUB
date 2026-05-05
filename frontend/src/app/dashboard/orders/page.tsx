"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { apiRequest } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

type OrderResponse = {
  id: string;
  listingId: number;
  listingTitle: string;
  listingCategory: string;
  listingImageUrl: string | null;
  type: "BUY" | "SWAP" | "DONATE";
  status: string;
  offeredPrice: number | null;
  finalPrice: number | null;
  offeredListingId: number | null;
  message: string | null;
  role: "BUYER" | "SELLER";
  counterpartyName: string;
  createdAt: string;
  updatedAt: string;
};

type OrderEvent = {
  action: string;
  order: OrderResponse;
};

type UserInfo = {
  id: number;
  name: string;
};

const tabs = ["All Orders", "Buying", "Selling", "Swapping"] as const;

type TabKey = (typeof tabs)[number];

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("All Orders");
  const [userId, setUserId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    let mounted = true;

    apiRequest<UserInfo>("/users/me")
      .then((user) => {
        if (!mounted) return;
        setUserId(user.id);
      })
      .catch(() => {
        if (!mounted) return;
        setUserId(null);
      });

    apiRequest<OrderResponse[]>("/orders")
      .then((data) => {
        if (!mounted) return;
        setOrders(data);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setOrders([]);
        setError(err instanceof Error ? err.message : "Unable to load orders");
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(`${API_BASE}/ws/updates`),
      reconnectDelay: 3000,
      debug: () => {}
    });

    client.onConnect = () => {
      client.subscribe(`/topic/orders/${userId}`, (frame) => {
        const payload = JSON.parse(frame.body) as OrderEvent;
        setOrders((prev) => {
          const existingIndex = prev.findIndex((order) => order.id === payload.order.id);
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = payload.order;
            return updated;
          }
          return [payload.order, ...prev];
        });
      });
    };

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [userId]);

  const filteredOrders = useMemo(() => {
    let data = orders;
    if (activeTab === "Buying") {
      data = data.filter((order) => order.role === "BUYER");
    } else if (activeTab === "Selling") {
      data = data.filter((order) => order.role === "SELLER");
    } else if (activeTab === "Swapping") {
      data = data.filter((order) => order.type === "SWAP");
    }

    if (search.trim()) {
      const term = search.toLowerCase();
      data = data.filter((order) =>
        order.listingTitle.toLowerCase().includes(term) ||
        order.counterpartyName.toLowerCase().includes(term)
      );
    }

    return data;
  }, [orders, activeTab, search]);

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString([], { month: "short", day: "2-digit", year: "numeric" });
  };

  const formatPrice = (value: number | null) => {
    if (value === null || Number.isNaN(value)) return "";
    return `$${value.toFixed(2)}`;
  };

  return (
    <div className="home orders-page">
      <header className="topbar">
        <Link className="logo" href="/">
          ReuseHub
        </Link>
        <nav className="nav">
          <Link href="/marketplace">Marketplace</Link>
          <a href="#wishlist">Wishlist</a>
          <a href="#community">Community</a>
          <Link className="active" href="/dashboard">
            Dashboard Overview
          </Link>
        </nav>
        <div className="topbar-actions">
          <div className="search">
            <span className="search-icon" aria-hidden>
              Search
            </span>
            <input
              placeholder="Search orders..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Link className="logout-link" href="/logout">
            Logout
          </Link>
          <Link className="avatar" href="/profile">A</Link>
        </div>
      </header>

      <main className="page dashboard-shell orders-shell">
        <aside className="dashboard-sidebar">
          <div className="impact-card-panel">
            <div className="impact-badge">Impact Dashboard</div>
            <p>Rank: Eco-Warrior</p>
          </div>
          <nav className="impact-nav">
            <Link href="/dashboard">Overview</Link>
            <Link href="/dashboard/listings">My Listings</Link>
            <Link className="active" href="/dashboard/orders">
              Orders
            </Link>
            <Link href="/marketplace/1/chat">Messages</Link>
            <button>Leaderboard</button>
          </nav>
          <Link className="btn primary full" href="/marketplace/add">
            + Add Item
          </Link>
        </aside>

        <section className="orders-main">
          <div className="orders-header">
            <div>
              <h1>My Orders</h1>
              <p>Track your sustainable exchanges, purchases, and sales.</p>
            </div>
            <div className="savings-pill">
              <span>Carbon Savings</span>
              <strong>12.4 kg CO2</strong>
            </div>
          </div>

          <div className="orders-tabs">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`tab-pill ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {error ? <div className="error">{error}</div> : null}

          <div className="orders-list">
            {filteredOrders.length === 0 ? (
              <div className="empty-card">No orders yet.</div>
            ) : (
              filteredOrders.map((order) => (
                <article className="order-card" key={order.id}>
                  <div className="order-media">
                    <div
                      className="order-image"
                      style={
                        order.listingImageUrl
                          ? { backgroundImage: `url(${order.listingImageUrl})` }
                          : undefined
                      }
                    />
                  </div>
                  <div className="order-body">
                    <div className="order-tags">
                      <span className="order-pill">{order.type}</span>
                      <span className={`status-pill ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                    <h3>{order.listingTitle}</h3>
                    <p>{order.message || `${order.counterpartyName} is coordinating.`}</p>
                    <div className="order-meta">
                      <span>{order.role === "BUYER" ? "Buying" : "Selling"}</span>
                      <span>{formatPrice(order.finalPrice ?? order.offeredPrice)}</span>
                    </div>
                  </div>
                  <div className="order-actions">
                    <span className="order-date">{formatDate(order.createdAt)}</span>
                    <div className="order-buttons">
                      <Link className="btn ghost" href={`/marketplace/${order.listingId}`}>
                        Details
                      </Link>
                      <Link className="btn" href={`/marketplace/${order.listingId}/chat`}>
                        Contact Partner
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <h3>ReuseHub</h3>
          <p>Circularity for a Greener Planet.</p>
        </div>
        <div>
          <h4>Platform</h4>
          <a href="#">Sustainability Report</a>
          <a href="#">Ethical Guidelines</a>
          <a href="#">Carbon Credits</a>
        </div>
        <div>
          <h4>Community</h4>
          <a href="#">Community Forum</a>
          <a href="#">Help Center</a>
          <a href="#">Success Stories</a>
        </div>
        <div>
          <h4>Legal</h4>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>
      </footer>
    </div>
  );
}
