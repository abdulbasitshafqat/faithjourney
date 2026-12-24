import type { Metadata } from "next";
import { Playfair_Display, Amiri, Lora, Gulzar } from "next/font/google"; // Import next/font/google first as it's a built-in
import { Toaster } from "@/components/ui/toaster";
import ReactQueryProvider from "@/components/providers/ReactQueryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { FontSizeProvider } from "@/components/providers/FontSizeProvider";
import { ScrollToTop } from "@/components/ui/scroll-to-top";
import AppFlowProvider from "@/components/providers/AppFlowProvider";
import { BottomNav } from "@/components/layout/BottomNav";
import { AppSplash } from "@/components/layout/AppSplash";
import { OfflineSupport } from "@/components/providers/OfflineSupport";
import { AudioPlayerProvider } from "@/components/providers/AudioPlayerContext";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { FloatingAudioPlayer } from "@/components/quran/FloatingAudioPlayer";
import "./globals.css";


const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  style: ["normal", "italic"], // italic sets the Quran transliteration
  variable: "--font-amiri",
  display: "swap",
  preload: false, // loads when Arabic text appears
});

const gulzar = Gulzar({
  subsets: ["arabic"],
  weight: ["400"],
  variable: "--font-gulzar",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.faithjourney.pro'),
  applicationName: "Faith Journey Pro",
  manifest: "/manifest.webmanifest",
  title: {
    default: "Faith Journey: Quran, Prayer Times, Hadith and Daily Lessons",
    template: "%s | Faith Journey"
  },
  description: "Read the Quran, see prayer times, learn in two-minute lessons and build a daily habit. Free, without ads, and no account needed.",
  keywords: ["Islamic app", "Quran online", "Authentic Hadith", "Prayer times", "Islamic knowledge", "Tasbih counter", "Faith Journey", "Islamic spirituality"],
  authors: [{ name: "Faith Journey Team" }],
  creator: "Faith Journey",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.faithjourney.pro",
    siteName: "Faith Journey",
    title: "Faith Journey: five quiet minutes with your faith, every day",
    description: "Quran, prayer times, hadith and short daily lessons in one calm place. Free and without ads.",
    images: [{
      url: "/og-image.png",
      width: 1200,
      height: 630,
      alt: "Faith Journey: five quiet minutes with your faith, every day"
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Faith Journey: five quiet minutes with your faith, every day",
    description: "Quran, prayer times, hadith and short daily lessons. Free and without ads.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "tZ9MAwXa5iOIoynLBjFxsjLMpKAVgBhpN6EEE_nmhHI",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Faith Journey",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Faith Journey",
    "url": "https://www.faithjourney.pro",
    "description": "Comprehensive Islamic platform featuring Quran, Hadith, prayer times, duas, and spiritual tools."
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Faith Journey Pro",
    "url": "https://www.faithjourney.pro",
    "logo": "https://www.faithjourney.pro/icon.png"
  }
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${playfair.variable} ${lora.variable} ${amiri.variable} ${gulzar.variable} font-serif antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider>
            <AppSplash />
            <OfflineSupport />
            <AppFlowProvider>
              <ReactQueryProvider>
                <FontSizeProvider>
                  <AudioPlayerProvider>
                    {children}
                    <BottomNav />
                    <FloatingAudioPlayer />
                    <ScrollToTop />
                    <Toaster />
                  </AudioPlayerProvider>
                </FontSizeProvider>
              </ReactQueryProvider>
            </AppFlowProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
