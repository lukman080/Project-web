// lib/auth.ts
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

        // ค้นหาจากฐานข้อมูล Supabase ผ่าน Prisma
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) return null;

        // ตรวจสอบรหัสผ่าน (ต้องเป็นรหัสที่ผ่านการ Hash มาแล้วเท่านั้น)
        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
        
        // กรณีพิเศษ: ถ้าคุณยังไม่อยากลบ admin ในฐานข้อมูล ให้เพิ่มเช็คแบบธรรมดาไว้ก่อน (ไม่แนะนำในระยะยาว)
        // if (credentials.password === user.password) isPasswordValid = true; 

        if (!isPasswordValid) return null;

        return {
          id: user.id,
          name: user.email.split('@')[0],
          email: user.email,
          role: user.role, // ค่า ADMIN หรือ USER จากช่อง role ในรูปของคุณ
        };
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
    }
  },
  session: { strategy: "jwt" },
  pages: { signIn: "/login" }
};