import type { MetadataRoute } from "next";

import { DESCRIPTION, PHOTOS, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Caspar Rubin",
    description: DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: PHOTOS[0].tone,
    theme_color: PHOTOS[0].tone,
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
