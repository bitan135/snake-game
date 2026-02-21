import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadataBase = new URL("https://snake-game.vercel.app");

export const metadata: Metadata = {
  title: "Snake - Classic Game",
  description: "Play the classic Snake game. A modern take on the timeless arcade game.",
  keywords: ["snake", "game", "arcade", "classic", "mobile", "pwa"],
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
    images: ["/icon-512.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Snake - Classic Game",
    description: "Play the classic Snake game",
    images: ["/icon-512.png"],
  },
  applicationName: "Snake Game",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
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
        
        {/* iOS PWA Meta Tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Snake" />
        <meta name="format-detection" content="telephone=no" />
        
        {/* iOS Touch Icons */}
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png" />
        
        {/* PWA */}
        <link rel="icon" type="image/png" sizes="32x32" href="/icon-192.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icon-192.png" />
      </head>
      <body className="antialiased bg-zinc-950 text-zinc-100 font-sans">
        <div style={{ 
          minHeight: "100dvh",
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
          paddingLeft: "env(safe-area-inset-left)",
          paddingRight: "env(safe-area-inset-right)",
        }}>
          {children}
        </div>
      </body>
    </html>
  );
}
