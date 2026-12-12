/** Edit Hero copy, skills and layout here; image paths stay in data/images.ts. */
import { images } from "@/data/images";

export const heroData = {
  id: "hero",
  label: "Home",
  name: "Md Monir Hosen",
  taglineLines: ["Thoughtful digital work,", "built around your goals."],
  skillsLabel: "Skills and experience",
  skills: [
    { label: "Website Building" },
    { label: "Crypto Trading" },
    { label: "Data Entry & Research" },
    { label: "Copywriting & Translation" },
    { label: "Content Creation" },
    { label: "Video Editing" },
    { label: "Motion Graphics" },
    { label: "Thumbnail & Graphic Design" },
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
