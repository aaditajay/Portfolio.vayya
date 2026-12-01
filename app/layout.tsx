import type { Metadata, Viewport } from "next";
import { Outfit, IBM_Plex_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import SiteChrome from "@/components/SiteChrome";
import PreviewBanner from "@/components/admin/PreviewBanner";
import { getSiteContent, isDraftPreviewActive } from "@/lib/cms/get-content";
import "@/styles/globals.css";

const display = Outfit({ subsets: ["latin"], weight: ["300", "400", "500", "700", "800", "900"], variable: "--f-display" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono" });

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteContent();
  return {
    metadataBase: new URL(site.url),
    title: {
      default: site.seoTitle || "Aadit Ajay · Project manager by mindset, builder by nature",
      template: site.seoTitleTemplate || `%s · ${site.name}`,
    },
    description: site.description,
    authors: [{ name: site.name, url: site.url }],
    openGraph: {
      type: "website",
      url: site.url,
      siteName: site.name,
      title: site.name,
      description: site.description,
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title: site.name, description: site.description },
  };
}

export const viewport: Viewport = { themeColor: "#1d2a21" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ nav, site }, draftActive] = await Promise.all([getSiteContent(), isDraftPreviewActive()]);
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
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
        <SiteChrome>
          <SmoothScroll />
          <Nav
            nav={nav}
            logoUrl={site.logoUrl}
            brandName={site.name}
            footNote={site.uiCopy?.navFootNote || `${site.location.replace(/, India$/, "")} · ${site.email}`}
            menuLabel={site.uiCopy?.navMenuLabel}
            closeLabel={site.uiCopy?.navCloseLabel}
            skipLabel={site.uiCopy?.skipToContent}
          />
        </SiteChrome>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteChrome>
          <Footer />
          {draftActive && <PreviewBanner />}
        </SiteChrome>
      </body>
    </html>
  );
}
