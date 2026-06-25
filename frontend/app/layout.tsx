import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News Pulse",
  description: "Topic-clustered news timeline",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}