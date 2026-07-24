import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AISTM - AI Soccer Trivia Maker",
  description: "Generate soccer trivia questions using AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
