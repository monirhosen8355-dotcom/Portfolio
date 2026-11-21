import { images } from "@/data/images";
import type { ImageAsset } from "@/data/images";

export type Website = {
  id: string;
  title: string;
  description: string;
  screenshot: ImageAsset | null;
  url: string | null;
};

export const websitesData = {
  id: "websites",
  title: "Websites I built",
  intro: "A few projects, built to be useful and easy to use.",
  previewFallbackHelp: "Preview coming soon.",
  visitLabel: "Visit site",
  reservedLabel: "Reserved for a future build",
  items: [
    {
      id: "shoplex",
      title: "Shoplex",
      description: "A storefront focused on clear product discovery.",
      screenshot: images.websites.shoplex,
      url: "https://shoplex.mahfilmap.online",
    },
    {
      id: "mahfil-map",
      title: "Mahfil Map",
      description: "A community platform for finding local events.",
      screenshot: images.websites.mahfilMap,
      url: "https://mahfilmap.online",
    },
    {
      id: "next-website",
      title: "Your next website",
      description: "Have a project in mind? Let's build it.",
      screenshot: null,
      url: null,
    },
  ] satisfies Website[],
};
