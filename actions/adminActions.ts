"use server";

import { prisma } from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import bcrypt from "bcrypt";

// ==========================================
// 1. ส่วนจัดการ USER (Admin Console)
// ==========================================

export async function getAllUsers() {
  return await prisma.user.findMany({
    include: {
      homeworks: {
        orderBy: { dueDate: 'asc' } 
      },
      _count: { select: { homeworks: true } }
    }
  });
}

export async function createUser(data: any) {
  try {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) return { success: false, error: "อีเมลนี้ถูกใช้งานแล้ว" };

    const hashedPassword = await bcrypt.hash(data.password, 10);
    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
      },
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: "ไม่สามารถสร้างผู้ใช้ได้" };
  }
}

export async function updateUser(id: string, data: any) {
  try {
    await prisma.user.update({
      where: { id },
      data: { name: data.name, email: data.email, role: data.role },
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) { return { success: false }; }
}

export async function deleteUser(id: string) {
  try {
    await prisma.user.delete({ where: { id } });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) { return { success: false }; }
}

// ==========================================
// 2. ส่วนจัดการ HOMEWORK (Admin CRUD)
// ==========================================

// ดึงข้อมูลการบ้านทั้งหมด
export async function getAllHomeworks() {
  try {
    return await prisma.homework.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    console.error("Fetch Homeworks Error:", error);
    return [];
  }
}

/**
 * ✨ ใหม่: ฟังก์ชันสำหรับ Admin แก้ไขงานของ User รายบุคคล
 */
export async function adminUpdateHomework(id: string, data: any) {
  try {
    await prisma.homework.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        dueDate: new Date(data.deadline),
        subject: data.subject,
        priority: data.priority,
      },
    });
    
    // รีเฟรชข้อมูลทั้งหน้า Dashboard และหน้า Users
    revalidatePath("/admin/users");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Update Homework Error:", error);
    return { success: false, error: "ไม่สามารถอัปเดตงานได้" };
  }
}

// ฟังก์ชันลบ (Soft Delete)
export async function deleteHomework(id: string) {
  try {
    await prisma.homework.update({
      where: { id },
      data: { deletedAt: new Date() }, // ✅ ตอนนี้ Prisma จะรู้จัก deletedAt แล้ว
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: "ลบไม่สำเร็จ" };
  }
}

// ฟังก์ชันกู้คืน (Restore)
export async function restoreHomework(id: string) {
  try {
    await prisma.homework.update({
      where: { id },
      data: { deletedAt: null }, // ✅ ล้างค่าให้เป็น null เพื่อให้งานกลับมาปกติ
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: "กู้คืนไม่สำเร็จ" };
  }
}
export async function updateUserRole(id: string, role: string) {
  try {
    await prisma.user.update({
      where: { id },
      data: { 
        // มั่นใจว่าชื่อ Field ใน Schema ของคุณคือ role นะครับ
        role: role as any 
      },
    });
    
    // สั่งให้ Next.js อัปเดตข้อมูลหน้า Dashboard และ Users ทันที
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/users");
    
    return { success: true };
  } catch (error) {
    console.error("Update Role Error:", error);
    return { success: false, error: "ไม่สามารถเปลี่ยนสิทธิ์ผู้ใช้ได้" };
  }
}