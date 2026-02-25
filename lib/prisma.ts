import { PrismaClient } from "@prisma/client";

// สร้างฟังก์ชันตัวช่วยเพื่อไม่ให้เกิดการสร้าง instance ซ้ำ
const prismaClientSingleton = () => {
  return new PrismaClient();
};

// ประกาศ type สำหรับ global object
declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

// ใช้ instance เดิมถ้ามีอยู่แล้ว หรือสร้างใหม่ถ้ายังไม่มี
export const prisma = globalThis.prisma ?? prismaClientSingleton();

// ในโหมด Development ให้เก็บค่าไว้ใน globalThis เพื่อให้รอดจากการทำ Hot Reload
if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;