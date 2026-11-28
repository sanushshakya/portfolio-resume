import type { Metadata } from "next";
import DesignGallery from "./DesignGallery";

export const metadata: Metadata = {
  title: "Designs | Sanush Shakya",
  description:
    "Web and mobile UI/UX design work by Sanush Shakya: interfaces for e-commerce, gaming, finance and AI products.",
  alternates: { canonical: "/design" },
};

export default function Page() {
  return <DesignGallery />;
}
