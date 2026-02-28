import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          // --- 1. กำหนดข้อมูล Admin หลัก (ใช้สำหรับการ Auto-Seed) ---
          const ADMIN_EMAIL = "admin@test.com";
          const ADMIN_PASSWORD = "password123";

          // --- 2. ตรวจสอบเงื่อนไข Admin พิเศษ ---
          if (credentials.email === ADMIN_EMAIL && credentials.password === ADMIN_PASSWORD) {
            // ค้นหาใน DB ว่ามี Admin อีเมลนี้หรือยัง
            let adminUser = await prisma.user.findUnique({
              where: { email: ADMIN_EMAIL }
            });

            // ถ้ายังไม่มี Admin ในระบบ (เคส Login ครั้งแรกสุด) ให้สร้างให้อัตโนมัติ
            if (!adminUser) {
              const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
              adminUser = await prisma.user.create({
                data: {
                  email: ADMIN_EMAIL,
                  password: hashedPassword,
                  name: "System Admin",
                  role: "ADMIN", // บังคับบทบาทเป็น ADMIN
                }
              });
            } else if (adminUser.role !== "ADMIN") {
              // กรณีมีอีเมลนี้ในระบบแต่ Role ไม่ใช่ ADMIN ให้บังคับอัปเดตเป็น ADMIN
              adminUser = await prisma.user.update({
                where: { email: ADMIN_EMAIL },
                data: { role: "ADMIN" }
              });
            }

            // อัปเดตเวลาเข้าใช้งานล่าสุด
            await prisma.user.update({
              where: { id: adminUser.id },
              data: { lastLogin: new Date() }
            });

            return {
              id: adminUser.id,
              email: adminUser.email,
              name: adminUser.name,
              role: adminUser.role,
            };
          }

          // --- 3. สำหรับ User ทั่วไป (ค้นหาและตรวจสอบรหัสผ่านตามปกติ) ---
          const user = await prisma.user.findUnique({
            where: { email: credentials.email }
          });

          // ถ้าไม่พบผู้ใช้ หรือ รหัสผ่านไม่ถูกต้อง
          if (!user) return null;
          
          const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
          if (!isPasswordValid) return null;

          // อัปเดตเวลา Login ล่าสุด
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() }
          });

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role, 
          };
        } catch (error) {
          console.error("AUTH_ERROR:", error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role; 
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
};