import type { NextConfig } from "next";
import os from "node:os";

function getNetworkOrigins(): string[] {
  const host = os.hostname();
  const addresses: string[] = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const info of list ?? []) {
      if (info.address) addresses.push(info.address);
    }
  }
  return Array.from(
    new Set([
      "127.0.0.1",
      "localhost",
      host,
      `${host}.local`,
      "*.local",
      "192.168.*.*",
      "10.*.*.*",
      "172.*.*.*",
      "*.*.*.*",
      ...addresses,
    ])
  );
}

function supabaseImagePattern() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return {
      protocol: u.protocol.replace(":", "") as "https" | "http",
      hostname: u.hostname,
      pathname: "/storage/v1/object/public/**",
    };
  } catch {
    return null;
  }
}

const specificPattern = supabaseImagePattern();

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      ...(specificPattern ? [specificPattern] : []),
      { protocol: "https", hostname: "**.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
  allowedDevOrigins: getNetworkOrigins(),
};

export default nextConfig;
