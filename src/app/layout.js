import "./globals.css";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: "SpendSense — Personal Finance Clarity",
  description:
    "Track your spending, build calmer budgets, and work towards your savings goals with SpendSense.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[var(--blue-dark)]/15 selection:text-[var(--ink)]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
