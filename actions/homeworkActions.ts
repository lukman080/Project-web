"use server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { supabase } from "@/lib/supabase"

interface AuthUser {
  id: string;
  role: string;
}

// ดึงข้อมูลการบ้านทั้งหมด
export async function getHomeworks() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return []

    const user = session.user as AuthUser;

    if (user.role === "ADMIN") {
      return await prisma.homework.findMany({
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      })
    }

    return await prisma.homework.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    })
  } catch (error) {
    console.error("Get Homeworks Error:", error)
    return []
  }
}

// สร้างการบ้านใหม่
export async function createHomework(formData: FormData) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized");

    const user = session.user as any;
    
    const title = formData.get("title") as string;
    const subject = formData.get("subject") as string;
    const type = formData.get("type") as string;
    const description = formData.get("description") as string;
    const dueDate = formData.get("dueDate") as string; 
    const file = formData.get("file") as File; 
    const priority = formData.get("priority") as string; 

    if (!title || title.trim() === "") return { error: "กรุณากรอกชื่อหัวข้อ" };

    let fileUrl = null;
    let fileNameSaved = null; // ✅ เพิ่มตัวแปรเก็บชื่อไฟล์

    if (file && file.size > 0) {
      fileNameSaved = file.name; // ✅ เก็บชื่อไฟล์ต้นฉบับไว้
      const fileExt = file.name.split('.').pop();
      const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const { data, error: uploadError } = await supabase.storage
        .from('homework-files') 
        .upload(uniqueFileName, file);

      if (uploadError) {
        console.error("Upload Error:", uploadError);
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from('homework-files')
          .getPublicUrl(uniqueFileName);
        
        fileUrl = publicUrl;
      }
    }

    // บันทึกลง Prisma
    const newHomework = await prisma.homework.create({
      data: { 
        title: title.trim(),
        subject: subject?.trim() || null,
        type: type?.trim() || null,
        description: description?.trim() || null,
        priority: priority || "low",
        status: "pending",
        userId: user.id, 
        fileUrl: fileUrl,
        fileName: fileNameSaved, // ✅ บันทึกชื่อไฟล์ต้นฉบับลง DB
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

// ลบการบ้าน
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

// อัปเดตสถานะงาน
export async function updateHomeworkStatus(id: string, currentStatus: string) {
  try {
    await prisma.homework.update({
      where: { id },
      data: { 
        status: currentStatus === "pending" ? "completed" : "pending"
      }
    })
    revalidatePath("/")
    revalidatePath("/homework")
    return { success: true }
  } catch (error) {
    return { error: "อัปเดตไม่สำเร็จ" }
  }
}

// ในไฟล์ actions/homeworkActions.ts

export async function editHomework(id: string, data: any) {
  try {
    if (!data.title || data.title.trim() === "") {
      return { error: "กรุณากรอกชื่อหัวข้อ" };
    }

    // เพิ่มจุดนี้: แปลงค่าไทยเป็นอังกฤษก่อนบันทึก เพื่อให้หน้าแรก (Calendar) ที่เช็คค่า 'high'/'medium' ทำงานได้
    let priorityVal = data.priority;
    if (priorityVal === "สำคัญมาก") priorityVal = "high";
    if (priorityVal === "สำคัญ") priorityVal = "medium";
    if (priorityVal === "ปกติ") priorityVal = "low";

    await prisma.homework.update({
      where: { id },
      data: { 
        title: data.title.trim(),
        description: data.description?.trim() || null,
        subject: data.subject?.trim() || null,
        priority: priorityVal, // บันทึกค่าที่แปลงแล้ว
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      }
    });

    // จุดเชื่อมต่อสำคัญ: สั่งให้ Next.js อัปเดต Cache หน้าแรก
    revalidatePath("/"); 
    revalidatePath("/homework");
    
    return { success: true };
  } catch (error) {
    console.error("Edit Error:", error);
    return { error: "ไม่สามารถแก้ไขข้อมูลได้" };
  }
}