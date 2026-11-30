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

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  allowedDevOrigins: getNetworkOrigins(),
};

export default nextConfig;
