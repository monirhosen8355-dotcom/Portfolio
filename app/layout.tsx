import type { Metadata } from "next";
import localFont from "next/font/local";
import { CustomCursor } from "@/components/CustomCursor";
import { Lantern } from "@/components/Lantern";
import { Navbar } from "@/components/Navbar";
import { PageLoader } from "@/components/PageLoader";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ThemeToggle } from "@/components/ThemeToggle";
import { socialData } from "@/data/social";
import { siteData } from "@/data/site";
import { images } from "@/data/images";
import "./globals.css";

/** Font sources stay local; edit family mappings in config/theme.ts. */
const merriweather = localFont({
  src: [
    {
      path: "../public/fonts/merriweather-latin-variable.woff2",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "../public/fonts/merriweather-latin-italic-variable.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
  variable: "--font-merriweather",
  display: "swap",
  preload: true,
});
export const metadata: Metadata = {
  title: siteData.title,
  description: siteData.description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://monirhosen.com"),
  alternates: { canonical: "/" },
  openGraph: {
    title: siteData.title,
    description: siteData.description,
    type: "website",
    locale: "en_US",
    images: [{
      url: images.brand.openGraph.path,
      width: images.brand.openGraph.recommendedSize.width,
      height: images.brand.openGraph.recommendedSize.height,
      alt: images.brand.openGraph.alt,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteData.title,
    description: siteData.description,
    images: [images.brand.openGraph.path],
  },
  icons: { icon: images.brand.favicon.path },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={merriweather.variable}
    >
      <body>
        <SmoothScroll>
          <PageLoader />
          <Navbar />
          <Lantern />
          <ThemeToggle />
          <ScrollProgress />
          <CustomCursor />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Person",
                name: siteData.name,
                url: process.env.NEXT_PUBLIC_SITE_URL || "https://monirhosen.com",
                jobTitle: "Content Creator, Video Editor, Ecommerce and Virtual Assistant Professional",
                description: siteData.description,
                email: socialData.email.address,
                sameAs: socialData.links
                  .filter((social) => social.name !== "Email")
                  .map((social) => social.href),
                address: { "@type": "PostalAddress", addressCountry: "BD" },
                knowsAbout: [
                  "Content Creation",
                  "Video Editing",
                  "E-commerce",
                  "Virtual Assistant",
                  "Crypto Trading",
                ],
              }),
            }}
          />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
