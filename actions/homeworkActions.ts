"use server"

import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { supabase } from "@/lib/supabase"

// 1. ดึงข้อมูลการบ้าน
export async function getHomeworks() {
  try {
    const session = await getServerSession(authOptions)
    // เช็คทั้ง session และ id ภายใน user
    if (!session?.user) return []
    
    // ดึง ID ออกมา (รองรับทั้งโครงสร้าง .id หรือ .sub)
    const userId = (session.user as any).id;
    const role = (session.user as any).role;

    if (role === "ADMIN") {
      return await prisma.homework.findMany({
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      })
    }

    // ดึงเฉพาะงานของ User นั้นๆ
    return await prisma.homework.findMany({
      where: { userId: userId }, 
      orderBy: { createdAt: 'desc' }
    })
  } catch (error) {
    console.error("Get Homeworks Error:", error)
    return []
  }
}

// 2. สร้างการบ้านใหม่
export async function createHomework(formData: FormData) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return { error: "Unauthorized" };

    const userId = (session.user as any).id;
    
    const title = formData.get("title") as string;
    const subject = formData.get("subject") as string;
    const type = formData.get("type") as string;
    const description = formData.get("description") as string;
    const dueDate = formData.get("dueDate") as string; 
    const file = formData.get("file") as File; 
    const priority = formData.get("priority") as string; 

    if (!title || title.trim() === "") return { error: "กรุณากรอกชื่อหัวข้อ" };

    let fileUrl = null;
    let fileNameSaved = null;

    if (file && file.size > 0) {
      fileNameSaved = file.name;
      const fileExt = file.name.split('.').pop();
      const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('homework-files') 
        .upload(uniqueFileName, file);

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage
          .from('homework-files')
          .getPublicUrl(uniqueFileName);
        fileUrl = publicUrl;
      }
    }

    const newHomework = await prisma.homework.create({
      data: { 
        title: title.trim(),
        subject: subject?.trim() || null,
        type: type?.trim() || null,
        description: description?.trim() || null,
        priority: priority || "low",
        status: "pending",
        userId: userId, 
        fileUrl: fileUrl,
        fileName: fileNameSaved,
        dueDate: dueDate ? new Date(dueDate) : null,
      }
    })
    
    revalidatePath("/")
    revalidatePath("/homework") 
    return { success: true, data: newHomework }
  } catch (error) {
    console.error("Create Error:", error)
    return { error: "ไม่สามารถบันทึกข้อมูลได้" }
  }
}

// 3. ลบการบ้าน
export async function deleteHomework(id: string) {
  try {
    await prisma.homework.delete({ where: { id } })
    revalidatePath("/")
    revalidatePath("/homework")
    return { success: true }
  } catch (error) {
    return { error: "ลบไม่สำเร็จ" }
  }
}

// 4. แก้ไขข้อมูล (Edit)
export async function editHomework(id: string, data: any) {
  try {
    if (!data.title || data.title.trim() === "") {
      return { error: "กรุณากรอกชื่อหัวข้อ" };
    }

    // Map ค่า Priority ให้ตรงกับ Database เสมอ
    const priorityMap: any = { "สำคัญมาก": "high", "สำคัญ": "medium", "ปกติ": "low" };
    const finalPriority = priorityMap[data.priority] || data.priority || "low";

    // จัดการเรื่องวันที่ให้รองรับทั้งชื่อ deadline และ dueDate
    const rawDate = data.deadline || data.dueDate;

    await prisma.homework.update({
      where: { id },
      data: { 
        title: data.title.trim(),
        description: data.description?.trim() || null,
        subject: data.subject?.trim() || null,
        priority: finalPriority,
        dueDate: rawDate ? new Date(rawDate) : null,
      }
    });

    revalidatePath("/"); 
    revalidatePath("/homework");
    return { success: true };
  } catch (error) {
    console.error("Edit Error:", error);
    return { error: "ไม่สามารถแก้ไขข้อมูลได้" };
  }
}

// 5. อัปเดตสถานะ (ติ๊กส่งงาน)
export async function updateHomeworkStatus(id: string, currentStatus: string) {
  try {
    await prisma.homework.update({
      where: { id },
      data: { status: currentStatus === "pending" ? "completed" : "pending" }
    })
    revalidatePath("/")
    revalidatePath("/homework")
    return { success: true }
  } catch (error) {
    return { error: "อัปเดตไม่สำเร็จ" }
  }
}