/** Edit Hero copy, skills and layout here; image paths stay in data/images.ts. */
import { images } from "@/data/images";

export const heroData = {
  id: "hero",
  label: "Home",
  name: "Md Monir Hosen",
  tagline: "Thoughtful digital work, built around your goals.",
  skillsLabel: "Skills and experience",
  skills: [
    { label: "Content Creation", angle: -60, left: 75, top: 6.7, tablet: true },
    { label: "Video Editing", angle: -30, left: 93.3, top: 25, tablet: false },
    { label: "Motion Graphics", angle: 0, left: 100, top: 50, tablet: true },
    { label: "Thumbnail & Graphic Design", angle: 30, left: 93.3, top: 75, tablet: false },
    { label: "E-commerce & Dropshipping", angle: 60, left: 75, top: 93.3, tablet: true },
    { label: "Print on Demand", angle: 90, left: 50, top: 100, tablet: false },
    { label: "Virtual Assistant", angle: 120, left: 25, top: 93.3, tablet: true },
    { label: "Data Entry & Research", angle: 150, left: 6.7, top: 75, tablet: false },
    { label: "Crypto Trading", angle: 180, left: 0, top: 50, tablet: true },
    { label: "Website Building", angle: 210, left: 6.7, top: 25, tablet: false },
    { label: "5+ Years of Experience", angle: 240, left: 25, top: 6.7, tablet: true, experience: true },
    { label: "Copywriting & Translation", angle: 270, left: 50, top: 0, tablet: false },
  ],
  experience: {
    value: 5,
    suffix: "+",
    label: "Years of Experience",
  },
  bodyLayer: images.hero.portrait,
  handLeftLayer: images.hero.hands.left,
  handRightLayer: images.hero.hands.right,
  handLeftWrist: "45% 78%",
  handRightWrist: "75% 82%",
};
