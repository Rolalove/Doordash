import { Urbanist, Bruno_Ace_SC } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bruno = Bruno_Ace_SC({
  variable: "--font-bruno",
  weight: "400",
  subsets: ["latin"],
});

export const metadata = {
  title: "AutoMate",
  description: "Car Rental Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${urbanist.variable} ${bruno.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
