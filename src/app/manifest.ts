import type { MetadataRoute } from "next";

// Lets the app be installed to the Home Screen and open full-screen like a native app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Life Planner",
    short_name: "Planner",
    description: "Shifts, classes, tasks and deadlines in one place.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
