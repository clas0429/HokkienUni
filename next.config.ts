import type { NextConfig } from "next";

const isPagesBuild = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isPagesBuild && {
    // The UI routes use .tsx. The proxy and server route handlers use .ts.
    pageExtensions: ["tsx"],
    output: "export",
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
    trailingSlash: true,
  }),
};

export default nextConfig;
