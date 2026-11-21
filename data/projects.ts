/** Edit project/work items and optional media paths here. */
import { images } from "@/data/images";

export const projectsData = {
  id: "projects",
  index: "07",
  title: "Selected Work",
  eyebrow: "SELECTED WORK",
  cta: "Open project",
  closeLabel: "Close project",
  items: [
    {
      title: "Digital Content System",
      category: "Content / Editing",
      year: "2026",
      image: images.projects.contentSystem,
      video: "",
      link: "#contact",
      summary: "Content planning, editing and publishing systems for brands.",
    },
    {
      title: "Commerce Growth Kit",
      category: "E-commerce",
      year: "2025",
      image: images.projects.commerceKit,
      video: "",
      link: "#contact",
      summary: "Product structure, page content and sales flow.",
    },
    {
      title: "Trading Research Desk",
      category: "Crypto / Research",
      year: "2025",
      image: images.projects.tradingDesk,
      video: "",
      link: "#crypto-expert",
      summary: "A dashboard concept for market positions, data screens and trading notes.",
    },
  ],
};
