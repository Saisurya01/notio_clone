import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Notio — Your workspace",
  description: "Notes, tasks, AI, and collaboration",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased text-ink bg-surface">{children}</body>
    </html>
  );
}
