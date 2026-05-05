"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { apiRequest } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

type ListingDetail = {
  id: number;
  userId: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  listingType: string;
  price: string | null;
  status: string;
  imageUrls: string[];
};

type UserInfo = {
  id: number;
  name: string;
  profileImageUrl: string | null;
};

type ChatMessage = {
  id: number;
  threadKey: string;
  senderId: number;
  content: string;
  createdAt: string;
};

type ChatHistoryResponse = {
  threadKey: string;
  messages: ChatMessage[];
};

type ChatSummary = {
  threadKey: string;
  listingId: number;
  otherUserId: number;
  otherUserName: string;
  otherUserAvatar: string | null;
  lastMessage: string;
  lastMessageAt: string | null;
};

const fallbackListing: ListingDetail = {
  id: 0,
  userId: 0,
  title: "1970s Film Camera",
  description: "Excellent mechanical condition, minor brass wear.",
  category: "ELECTRONICS",
  condition: "GOOD",
  listingType: "SWAP",
  price: "$120",
  status: "ACTIVE",
  imageUrls: []
};

const fallbackSeller: UserInfo = {
  id: 0,
  name: "Marcus Chen",
  profileImageUrl: null
};

const chatPreview = [
  {
    name: "Marcus Chen",
    message: "Is the vintage camera still available?",
    time: "2m ago",
    active: true
  },
  {
    name: "Sarah Jenkins",
    message: "Sent you a swap request",
    time: "1h ago",
    active: false
  },
  {
    name: "David Miller",
    message: "Thanks! The planter looks great in my dorm.",
    time: "Yesterday",
    active: false
  }
];

export default function ChatPage({ params }: { params: { id: string } }) {
  const [listing, setListing] = useState<ListingDetail>(fallbackListing);
  const [seller, setSeller] = useState<UserInfo>(fallbackSeller);
  const [currentUserId, setCurrentUserId] = useState<number>(1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatList, setChatList] = useState<ChatSummary[]>([]);
  const [draft, setDraft] = useState<string>("");
  const [connected, setConnected] = useState<boolean>(false);
  const clientRef = useRef<Client | null>(null);
  const listingId = Number(params.id);

  useEffect(() => {
    let mounted = true;

    apiRequest<ListingDetail>(`/listings/${params.id}`)
      .then((data) => {
        if (!mounted) return;
        setListing(data);
        return apiRequest<UserInfo>(`/users/${data.userId}`)
          .then((user) => {
            if (!mounted) return;
            setSeller(user);
          })
          .catch(() => {
            if (!mounted) return;
            setSeller(fallbackSeller);
          });
      })
      .catch(() => {
        if (!mounted) return;
        setListing(fallbackListing);
        setSeller(fallbackSeller);
      });

    apiRequest<UserInfo>("/users/me")
      .then((user) => {
        if (!mounted) return;
        setCurrentUserId(user.id);
      })
      .catch(() => {
        if (!mounted) return;
        setCurrentUserId(1);
      });

    apiRequest<ChatSummary[]>("/chats")
      .then((data) => {
        if (!mounted) return;
        setChatList(data);
      })
      .catch(() => {
        if (!mounted) return;
        setChatList([]);
      });

    return () => {
      mounted = false;
    };
  }, [params.id]);

  const threadKey = useMemo(() => {
    if (!listingId || !seller.id || !currentUserId) return null;
    const low = Math.min(currentUserId, seller.id);
    const high = Math.max(currentUserId, seller.id);
    return `${listingId}-${low}-${high}`;
  }, [listingId, seller.id, currentUserId]);

  useEffect(() => {
    if (!threadKey || !seller.id || !currentUserId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(`${API_BASE}/ws/chat`),
      reconnectDelay: 3000,
      debug: () => {}
    });

    client.onConnect = () => {
      setConnected(true);
      client.subscribe(`/topic/chats/${threadKey}/history`, (frame) => {
        const payload = JSON.parse(frame.body) as ChatHistoryResponse;
        setMessages(payload.messages || []);
      });
      client.subscribe(`/topic/chats/${threadKey}/messages`, (frame) => {
        const payload = JSON.parse(frame.body) as ChatMessage;
        setMessages((prev) => [...prev, payload]);
      });
      client.publish({
        destination: "/app/chat.join",
        body: JSON.stringify({
          listingId,
          userId: currentUserId,
          otherUserId: seller.id
        })
      });
    };

    client.onDisconnect = () => setConnected(false);

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
      setConnected(false);
    };
  }, [threadKey, listingId, seller.id, currentUserId]);

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !clientRef.current || !seller.id) return;
    clientRef.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({
        listingId,
        userId: currentUserId,
        otherUserId: seller.id,
        content: text
      })
    });
    setDraft("");
  };

  const formatTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatRelative = (value: string | null) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const listingTypeLabel = useMemo(() => {
    if (listing.listingType === "SWAP") return "Swap Only";
    if (listing.listingType === "DONATE") return "Free";
    return "Direct Buy";
  }, [listing.listingType]);

  const priceLabel = useMemo(() => {
    if (listing.listingType === "SWAP") return "Trade";
    if (listing.listingType === "DONATE") return "$0";
    return listing.price ?? "$0";
  }, [listing.listingType, listing.price]);

  return (
    <div className="home chat-page">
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
            <input placeholder="Search eco-goods..." />
          </div>
          <button className="icon-btn" aria-label="Cart">
            🛒
          </button>
          <Link className="logout-link" href="/logout">
            Logout
          </Link>
          <Link className="avatar" href="/profile">A</Link>
        </div>
      </header>

      <main className="page chat-shell">
        <aside className="impact-sidebar">
          <div className="impact-card-panel">
            <div className="impact-badge">Impact Dashboard</div>
            <p>Rank: Eco-Warrior</p>
          </div>
          <nav className="impact-nav">
            <button>Overview</button>
            <button>My Listings</button>
            <button>Orders</button>
            <button className="active">Messages</button>
            <button>Leaderboard</button>
          </nav>
          <Link className="btn primary full" href="/marketplace/add">
            + Add Item
          </Link>
        </aside>

        <section className="message-panel">
          <div className="message-panel-header">
            <h2>Messages</h2>
            <div className="chat-search">
              <span>Search</span>
              <input placeholder="Search chats..." />
            </div>
          </div>
          <div className="message-panel-list">
            {(chatList.length ? chatList : chatPreview.map((chat, index) => ({
              threadKey: `fallback-${index}`,
              listingId,
              otherUserId: index + 1,
              otherUserName: chat.name,
              otherUserAvatar: null,
              lastMessage: chat.message,
              lastMessageAt: null
            }))).map((chat) => {
              const isActive = threadKey ? chat.threadKey === threadKey : false;
              const initial = chat.otherUserName ? chat.otherUserName[0] : "?";
              return (
                <button key={chat.threadKey} className={`chat-preview ${isActive ? "active" : ""}`}>
                  <div className="avatar">{initial}</div>
                  <div className="chat-preview-body">
                    <strong>{chat.otherUserName}</strong>
                    <span>{chat.lastMessage}</span>
                  </div>
                  <time>{formatRelative(chat.lastMessageAt) || ""}</time>
                </button>
              );
            })}
          </div>
        </section>

        <section className="thread-panel">
          <div className="thread-header">
            <div className="thread-user">
              <div className="avatar">{seller.name.slice(0, 1)}</div>
              <div>
                <strong>{seller.name}</strong>
                <span>{connected ? "Online" : "Connecting..."}</span>
              </div>
            </div>
            <div className="thread-actions">
              <button className="icon-btn" aria-label="Video call">🎥</button>
              <button className="icon-btn" aria-label="Voice call">📞</button>
              <button className="icon-btn" aria-label="More">⋯</button>
            </div>
          </div>

          <div className="thread-body">
            <div className="thread-date">Monday, Oct 24</div>

            <div className="chat-offer">
              <div className="offer-text">
                <strong>{seller.name} requested a swap</strong>
                <span>He offered: Restored Record Player in exchange for your Vintage Camera.</span>
              </div>
              <div className="offer-actions">
                <button className="btn primary">View Offer</button>
                <button className="btn ghost">Decline</button>
              </div>
            </div>

            {messages.map((message) => {
              const isMe = message.senderId === currentUserId;
              return (
                <div key={message.id} className={`message-bubble ${isMe ? "me" : "other"}`}>
                  <p>{message.content}</p>
                  <span>{formatTime(message.createdAt)}</span>
                </div>
              );
            })}
          </div>

          <div className="thread-input">
            <button className="icon-btn" aria-label="Add attachment">+</button>
            <div className="input-shell">
              <input
                placeholder="Type a message..."
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSend();
                }}
              />
            </div>
            <button className="btn primary" onClick={handleSend}>
              Send
            </button>
          </div>
        </section>

        <aside className="detail-panel">
          <div className="item-card">
            <div
              className="item-image"
              style={
                listing.imageUrls[0]
                  ? { backgroundImage: `url(${listing.imageUrls[0]})` }
                  : undefined
              }
            />
            <div className="item-header">
              <h4>{listing.title}</h4>
              <span className="tag">{listingTypeLabel}</span>
            </div>
            <p>{listing.description}</p>
            <div className="item-price">{priceLabel}</div>
          </div>
          <div className="quick-actions">
            <button className="btn primary full">Accept Swap</button>
            <button className="btn ghost full">Direct Buy</button>
            <button className="btn ghost full">Decline Offer</button>
          </div>
          <div className="safe-card">
            <strong>Safety First</strong>
            <p>
              Always meet in public spaces and verify items before finalizing any
              swap. Use ReuseHub secure checkout for cash transactions.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
