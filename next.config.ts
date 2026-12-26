import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  agentRules: false,
  // Next's development debug/HMR stream also carries hydration data. Permit
  // loopback and this machine's LAN addresses, without allowing arbitrary origins.
  ...(process.env.NODE_ENV === "development"
    ? {
        allowedDevOrigins: [
          "127.0.0.1",
          ...Object.values(networkInterfaces()).flatMap((addresses) =>
            (addresses ?? [])
              .filter(
                (address) => address.family === "IPv4" && !address.internal,
              )
              .map((address) => address.address),
          ),
        ],
      }
    : {}),
};

export default nextConfig;
