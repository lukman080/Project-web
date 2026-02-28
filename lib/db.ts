import { PrismaClient } from "@prisma/client";

// ป้องกันปัญหา TypeScript แจ้งเตือนเรื่อง Global variable
declare global {
  var prisma: PrismaClient | undefined;
}

/**
 * สร้างอินสแตนซ์ของ PrismaClient
 * โดยใช้รูปแบบ Singleton เพื่อป้องกันการสร้าง Connection กับฐานข้อมูลมากเกินไป (Connection Pool Limit)
 * โดยเฉพาะในช่วงการพัฒนา (Development) ที่ Next.js จะทำการ Hot Reload บ่อยครั้ง
 */
export const db = globalThis.prisma || new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

// เก็บค่า db ไว้ใน globalThis เฉพาะในช่วงที่ไม่ใช่ Production เพื่อให้ถูกนำกลับมาใช้ใหม่ได้หลังการ Reload
if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = db;
}