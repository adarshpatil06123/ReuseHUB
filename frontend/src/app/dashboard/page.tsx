import Link from "next/link";

const listings = [
  {
    id: 1,
    name: "iPad Pro (2020)",
    category: "ELECTRONICS",
    status: "Available"
  },
  {
    id: 2,
    name: "Patagonia Jacket",
    category: "CLOTHING",
    status: "Pending"
  },
  {
    id: 3,
    name: "Office Ergonomic Chair",
    category: "FURNITURE",
    status: "Sold"
  }
];

const requests = [
  {
    id: 1,
    name: "Sarah Jenkins",
    message: "wants to swap for your iPad Pro",
    highlight: true
  },
  {
    id: 2,
    name: "Marcus Chen",
    message: "requested your Patagonia Jacket",
    highlight: false
  }
];

export default function DashboardPage() {
  return (
    <div className="home dashboard-page">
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

      <main className="page dashboard-shell">
        <aside className="dashboard-sidebar">
          <div className="impact-card-panel">
            <div className="impact-badge">Impact Dashboard</div>
            <p>Rank: Eco-Warrior</p>
          </div>
          <nav className="impact-nav">
            <button className="active">Overview</button>
            <Link href="/dashboard/listings">My Listings</Link>
            <Link href="/dashboard/orders">Orders</Link>
            <Link href="/marketplace/1/chat">Messages</Link>
          </nav>
          <Link className="btn primary full" href="/marketplace/add">
            + Add Item
          </Link>
        </aside>

        <section className="dashboard-main">
          <div className="stat-grid">
            <div className="stat-card">
              <div>
                <span className="stat-label">Total Impact</span>
                <strong>842</strong>
                <span className="stat-sub">Eco Score +12% this month</span>
              </div>
              <div className="stat-icon">G</div>
            </div>
            <div className="stat-card">
              <div>
                <span className="stat-label">Active Listings</span>
                <strong>14</strong>
                <span className="stat-sub">Items currently live for swap</span>
              </div>
              <div className="stat-icon">T</div>
            </div>
            <div className="stat-card">
              <div>
                <span className="stat-label">Carbon Saved</span>
                <strong>24.5 kg</strong>
                <span className="stat-sub">Equivalent to planting 2 trees</span>
              </div>
              <div className="stat-icon">L</div>
            </div>
          </div>

          <div className="milestone-card">
            <div className="milestone-copy">
              <span className="milestone-pill">Milestone Unlocked</span>
              <h2>The "Plastic Pioneer" Badge is within reach!</h2>
              <p>
                Complete 3 more swaps this week to reduce another 5kg of landfill
                waste and unlock your next digital badge.
              </p>
              <button className="btn primary">View Challenges</button>
            </div>
            <div className="milestone-graphic">
              <div className="milestone-emblem">Sustainability</div>
              <span>Safe for Work</span>
            </div>
          </div>

          <div className="dashboard-lower">
            <div className="listing-panel">
              <div className="panel-head">
                <h3>My Active Listings</h3>
                <Link className="link" href="/marketplace">
                  View All
                </Link>
              </div>
              <div className="listing-table">
                <div className="table-row header">
                  <span>Item</span>
                  <span>Category</span>
                  <span>Status</span>
                  <span>Action</span>
                </div>
                {listings.map((item) => (
                  <div className="table-row" key={item.id}>
                    <div className="table-item">
                      <div className="table-thumb" />
                      <span>{item.name}</span>
                    </div>
                    <span className="table-pill">{item.category}</span>
                    <span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span>
                    <span className="table-action">...</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="request-panel">
              <div className="panel-head">
                <h3>Recent Requests</h3>
                <span className="badge">2 New</span>
              </div>
              {requests.map((request) => (
                <div className={`request-card ${request.highlight ? "highlight" : ""}`} key={request.id}>
                  <div className="request-user">
                    <div className="avatar">{request.name[0]}</div>
                    <div>
                      <strong>{request.name}</strong>
                      <p>{request.message}</p>
                    </div>
                  </div>
                  <div className="request-actions">
                    {request.highlight ? (
                      <>
                        <button className="btn primary">Accept</button>
                        <button className="btn ghost">Decline</button>
                      </>
                    ) : (
                      <Link className="btn ghost" href="/marketplace/1/chat">
                        Message {request.name.split(" ")[0]}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <h3>ReuseHub</h3>
          <p>Empowering students to build a more sustainable future.</p>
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
          <a href="#">Events</a>
        </div>
        <div>
          <h4>Support</h4>
          <a href="#">Help Center</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>
      </footer>
    </div>
  );
}
