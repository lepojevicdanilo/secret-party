import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./theme.css";
import "./public.css";
import "./design-system.css";
import ClubTheme from "@/components/ClubTheme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Secret Party",
  description: "Klupske rezervacije, porudžbine i pregled potrošnje",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="sr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><ClubTheme/>{children}</body>
    </html>
  );
}
