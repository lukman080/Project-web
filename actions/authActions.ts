"use server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcrypt"

export async function registerUser(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const name = formData.get("name") as string

  try {
    // 1. เช็คว่ามีอีเมลนี้ในระบบหรือยัง
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) return { error: "อีเมลนี้ถูกใช้งานแล้ว" }

    // 2. เข้ารหัสรหัสผ่าน (สำคัญมาก ถ้าไม่ทำจะ Login ไม่ได้)
    const hashedPassword = await bcrypt.hash(password, 10)

    // 3. บันทึกลงฐานข้อมูล
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword, // เก็บตัวที่เข้ารหัสแล้ว
        role: "USER", // ค่าเริ่มต้น
      }
    })

    return { success: true }
  } catch (error) {
    return { error: "เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล" }
  }
  
}