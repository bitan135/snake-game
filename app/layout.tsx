import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snake - Classic Game",
  description: "Play the classic Snake game. A modern take on the timeless arcade game.",
  keywords: ["snake", "game", "arcade", "classic", "mobile"],
  authors: [{ name: "Snake Game" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Snake",
  },
  openGraph: {
    title: "Snake - Classic Game",
    description: "Play the classic Snake game",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#09090b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-zinc-950 text-zinc-100 font-sans">
        {children}
      </body>
    </html>
  );
}
