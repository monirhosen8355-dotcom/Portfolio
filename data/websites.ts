import { images } from "@/data/images";
import type { ImageAsset } from "@/data/images";

export type Website = {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  screenshot: ImageAsset;
  url: string;
};

export const websitesData = {
  id: "websites",
  title: "Websites I built",
  intro: "A few projects, built to be useful and easy to use.",
  visitLabel: "Visit site",
  items: [
    {
      id: "shoplex",
      number: "01",
      tag: "Online Store",
      title: "Shoplex",
      description: "A storefront focused on clear product discovery.",
      screenshot: images.websites.shoplex,
      url: "https://shoplex.mahfilmap.online/",
    },
    {
      id: "mahfil-map",
      number: "02",
      tag: "Community Platform",
      title: "Mahfil Map",
      description: "A community platform for finding local events.",
      screenshot: images.websites.mahfilMap,
      url: "https://mahfilmap.online/",
    },
  ] satisfies Website[],
};
