import { MetadataRoute } from "next/dist/lib/metadata/types/metadata-interface";

import { baseUrl } from "./constants";

export const dynamic = "force-static";

const lastModified = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: baseUrl,
      lastModified: lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
