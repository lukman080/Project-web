import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb", // เพิ่มบรรทัดนี้เพื่อขยายขนาดการอัปโหลดไฟล์
    },
  },
};

export default nextConfig;