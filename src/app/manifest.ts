import type { MetadataRoute } from "next";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/features/marketing/data/landing-content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Trading Analysis Workspace`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f1",
    theme_color: "#4e9a57",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
