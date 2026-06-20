import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CEKHARGA",
  description: "CEKHARGA 1.0",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
