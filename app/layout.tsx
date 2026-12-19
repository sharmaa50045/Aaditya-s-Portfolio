import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import { defaultContent, siteUrl } from "@/lib/default-content";
import "./globals.css";

/* Self-hosted variable fonts via next/font (preloaded, zero layout shift, no network at build). */
const manrope = localFont({
  src: "./fonts/Manrope-Variable.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});
const jetbrains = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
  preload: false, // only used in the hero terminal
});
const dmSans = localFont({
  src: "./fonts/DMSans-Variable.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets content use the safe areas (notch / home indicator)
  themeColor: "#140E0B",
};

const name = defaultContent.profile.name;

/** Site-wide defaults. The home page overrides title/description from the saved content. */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: name, template: `%s | ${name}` },
  applicationName: name,
  authors: [{ name }],
  appleWebApp: { capable: true, title: name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

/**
 * Runs before first paint (public site only, not /admin):
 *  • applies the saved theme (no light→dark flash)
 *  • marks first visits so the splash shows only once
 *  • enables the hero intro (skipped when the user prefers reduced motion)
 */
const prePaint = `(function(){try{var d=document.documentElement;
var t=localStorage.getItem('theme');if(t==='dark'){d.classList.add('dark');}
if(location.pathname.indexOf('/admin')===0)return;
d.classList.add('site');
if(!localStorage.getItem('as-visited')){d.setAttribute('data-splash','1');}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro','log-wait');setTimeout(function(){d.classList.remove('intro','log-wait')},6000);}
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${dmSans.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body className="min-h-svh bg-bg font-sans text-fg">
        <a
          href="#main"
          className="sr-only z-[110] rounded-full bg-ink px-5 py-3 font-semibold text-sand focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        {children}
        <div className="grain" aria-hidden />
        <Toaster
          position="top-center"
          offset="calc(env(safe-area-inset-top) + 76px)"
          toastOptions={{
            style: { borderRadius: 20, background: "#1C1310", color: "#F5EEE4", border: "none", fontFamily: "var(--font-dm-sans)" },
          }}
        />
      </body>
    </html>
  );
}
