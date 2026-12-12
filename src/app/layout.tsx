import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { DESCRIPTION, TAGLINE, siteUrl } from "@/lib/site";
import "./globals.css";

/** Funnel Display sets the words; Funnel Sans the reading text. Both are served by the site. */
const display = Funnel_Display({
  subsets: ["latin"],
  variable: "--font-funnel-display",
  display: "swap",
});

const sans = Funnel_Sans({
  subsets: ["latin"],
  variable: "--font-funnel-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: `Scalar · ${TAGLINE}`,
    template: "%s · Scalar",
  },
  description: DESCRIPTION,
  applicationName: "Scalar",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Scalar",
    title: "Scalar",
    description: TAGLINE,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Scalar",
    description: TAGLINE,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F5F7" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0C0E" },
  ],
};

/**
 * Runs before the first paint: marks that JS is available (for reveal animations), applies the
 * saved or system appearance, and notes whether the visitor is on a Mac. No layout shift, no flash.
 * It also turns off the browser's scroll restoration: the home page is a scroll story, so a
 * reload starts it from the top instead of dropping the visitor mid-scene (links to an anchor
 * still land on it).
 */
const BOOT_SCRIPT = `(function(){try{if('scrollRestoration' in history)history.scrollRestoration='manual';if(!location.hash)window.scrollTo(0,0);var d=document.documentElement;d.classList.add('js');var t=localStorage.getItem('scalar-theme');if(t!=='light'&&t!=='dark')t='system';d.dataset.theme=t;var dark=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',dark);var n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||n.userAgent;d.dataset.platform=/mac/i.test(p)&&!(n.maxTouchPoints>1)?'mac':'other';}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      {/* No background on the body: the page's ground is on <html>, so the travelling ƒ's light
          (GlyphConductor, behind all content) shows between the sections. */}
      <body className="flex min-h-dvh flex-col text-ink">
        <a
          href="#main"
          className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-surface px-4 py-2 text-[14px] font-medium text-ink shadow-md focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Nav />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </MotionProvider>
        <RevealObserver />
        <SmoothScroll />
      </body>
    </html>
  );
}
