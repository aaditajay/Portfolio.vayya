import type { Metadata, Viewport } from "next";
import { Outfit, IBM_Plex_Mono, Caveat } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { site } from "@/content/site";
import "@/styles/globals.css";

const display = Outfit({ subsets: ["latin"], weight: ["300", "400", "500", "700", "800", "900"], variable: "--f-display" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono" });
const hand = Caveat({ subsets: ["latin"], weight: ["500"], variable: "--f-hand" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Aadit Ajay — Project manager by mindset, builder by nature", template: "%s — Aadit Ajay" },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  openGraph: {
    type: "website",
    url: site.url,
    siteName: "Aadit Ajay",
    title: "Aadit Ajay",
    description: site.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: "Aadit Ajay", description: site.description },
};

export const viewport: Viewport = { themeColor: "#1d2a21" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        {/* Enables scroll-reveal styles only when JS runs, so nothing stays hidden without it. */}
        {/* Fade-in effects are only enabled once React is actually running. If the
            app hasn't started within 2.5s (script error, old browser, extension),
            everything is shown as-is so no section can stay invisible. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.hasAttribute('data-ready'))d.classList.remove('js')},2500)",
          }}
        />
      </head>
      <body>
        <Nav />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
