import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "dar — Dubai Property Auctions",
    template: "%s · dar",
  },
  description: "Demonstration environment for Dubai property auctions. Fictional listings, simulated integrations, and no live funds.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
