import { MetadataRoute } from "next/dist/lib/metadata/types/metadata-interface";

import { baseUrl } from "./constants";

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
