import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const sofiaSans = Sofia_Sans({
  variable: "--font-sofia-sans",
  subsets: ["latin", "latin-ext", "cyrillic", "greek"],
});

const sofiaSansCondensed = Sofia_Sans_Condensed({
  variable: "--font-sofia-sans-condensed",
  subsets: ["latin", "latin-ext", "cyrillic", "greek"],
  preload: false,
});

export const metadata: Metadata = {
  title: "Last War Alliance Manager",
  description: "Manage your Last War: Survival alliance.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sofiaSans.variable} ${sofiaSansCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
