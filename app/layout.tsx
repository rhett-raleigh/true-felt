import type { Metadata, Viewport } from "next";
import { Geist, Zilla_Slab } from "next/font/google";
import { ThemeProvider } from "next-themes";
import SiteHeader from "./components/SiteHeader";
import { GameProvider } from "./context/GameContext";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

const zilla = Zilla_Slab({
  variable: "--font-zilla",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: { default: "True Felt: learn blackjack", template: "%s | True Felt" },
  description:
    "Learn the rules of blackjack, practice the right move for every hand, and play with free chips.",
  appleWebApp: { capable: true, title: "True Felt", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f5ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1511" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${zilla.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <GameProvider>
            <SiteHeader />
            <main className="mx-auto w-full max-w-3xl px-4 pb-10">{children}</main>
          </GameProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
