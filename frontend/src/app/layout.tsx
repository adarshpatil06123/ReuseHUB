import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ReuseHub",
  description: "Campus-only resource sharing and marketplace"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
