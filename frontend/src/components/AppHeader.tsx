"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/dashboard", label: "Dashboard" }
];

const isActivePath = (pathname: string, href: string) => {
  if (href === "/marketplace") {
    return pathname === "/marketplace" || pathname.startsWith("/marketplace/");
  }
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  }
  return pathname === href;
};

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="topbar">
      <Link className="logo" href="/">
        ReuseHub
      </Link>
      <nav className="nav">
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
      <div className="topbar-actions">
        <div className="search">
          <span className="search-icon" aria-hidden>
            Search
          </span>
          <input type="search" placeholder="Search marketplace..." />
        </div>
        <Link className="logout-link" href="/logout">
          Logout
        </Link>
        <Link className="avatar" href="/profile">
          A
        </Link>
      </div>
    </header>
  );
}
