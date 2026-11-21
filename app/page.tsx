import { existsSync } from "node:fs";
import { join } from "node:path";
import { LazySections } from "@/components/LazySections";
import { Hero } from "@/sections/Hero";
import { images } from "@/data/images";

/** Edit section order here; each section and its copy are isolated under /sections and /data. */
export default function Home() {
  const publicDirectory = join(process.cwd(), "public");
  const leftHandPath = join(publicDirectory, images.hero.hands.left.path.slice(1));
  const rightHandPath = join(publicDirectory, images.hero.hands.right.path.slice(1));

  return (
    <main>
      <Hero
        hasLeftHandLayer={existsSync(leftHandPath)}
        hasRightHandLayer={existsSync(rightHandPath)}
      />
      <LazySections />
    </main>
  );
}
