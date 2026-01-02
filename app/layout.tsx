import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const font = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Agentic Business Control",
  description:
    "Strategic AI co-pilot that orchestrates operations, decisions, and automations across your business."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`antialiased ${font.variable}`}>
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
