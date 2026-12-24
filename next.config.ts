import type { NextConfig } from "next";
export default {
  reactStrictMode: true,
  devIndicators: false,
  // The resume was published under the old name first.
  redirects: async () => [{ source: "/Anand-Mali-Resume.pdf", destination: "/Anand-Sundesha-Resume.pdf", permanent: true }],
} satisfies NextConfig;
