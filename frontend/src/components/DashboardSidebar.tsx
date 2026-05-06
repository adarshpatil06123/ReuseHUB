"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/listings", label: "My Listings" },
  { href: "/dashboard/orders", label: "Orders" },
  { href: "/marketplace/1/chat", label: "Messages" }
];

const isActivePath = (pathname: string, href: string) => {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  if (href.startsWith("/dashboard/")) {
    return pathname.startsWith(href);
  }
  if (href.startsWith("/marketplace")) {
    return pathname.startsWith("/marketplace") && pathname.includes("/chat");
  }
  return pathname === href;
};

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="dashboard-sidebar">
      <div className="impact-card-panel">
        <div className="impact-badge">Impact Dashboard</div>
        <p>Rank: Eco-Warrior</p>
      </div>
      <nav className="impact-nav">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={isActivePath(pathname, item.href) ? "active" : ""}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link className="btn primary full" href="/marketplace/add">
        + Add Item
      </Link>
    </aside>
  );
}
