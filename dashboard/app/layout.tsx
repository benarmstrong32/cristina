import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ad Results Dashboard",
  description: "Meta ad spend, leads, intro calls and ROAS.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/icon.png", apple: "/brand/apple-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;500;600;700;800&family=Barlow+Condensed:wght@600;700&display=swap" />
        {/* Apply the saved light/dark choice before the page paints. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
