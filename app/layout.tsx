import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShadowAI — Discover & Govern AI Tools Across Your Enterprise",
  description: "See every AI tool your team is using. Classify risk, enforce policy, and control costs — before compliance and security teams come knocking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
