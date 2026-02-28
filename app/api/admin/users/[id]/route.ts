import { NextResponse } from 'next/server';
import { db } from "@/lib/db";
import { getServerSession } from 'next-auth'; // กรณีใช้ Next-Auth
import { authOptions } from '@/lib/auth';   // ปรับ path ตามไฟล์ auth ของคุณ

/**
 * 1. ฟังก์ชันแก้ไขข้อมูลผู้ใช้ (PUT)
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // --- ส่วนการเช็คสิทธิ์ (Security Check) ---
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'สิทธิ์ไม่เพียงพอ' }, { status: 403 });
    }

    const body = await req.json();
    const { name, email, role } = body;
    const userId = params.id;

    // ตรวจสอบว่ามีข้อมูลส่งมาไหม
    if (!name || !email || !role) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }, { status: 400 });
    }

    const updatedUser = await db.user.update({
      where: { id: userId },
      data: { name, email, role },
    });

    return NextResponse.json({ 
      message: 'อัปเดตข้อมูลผู้ใช้สำเร็จ', 
      user: updatedUser 
    }, { status: 200 });

  } catch (error: any) {
    console.error('Update Error:', error);
    return NextResponse.json({ error: 'ไม่สามารถแก้ไขข้อมูลได้' }, { status: 500 });
  }
}

/**
 * 2. ฟังก์ชันลบผู้ใช้ (DELETE)
 */
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // --- ส่วนการเช็คสิทธิ์ (Security Check) ---
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'สิทธิ์ไม่เพียงพอ' }, { status: 403 });
    }

    const userId = params.id;

    // ป้องกัน Admin ลบตัวเอง
    if (userId === session.user.id) {
      return NextResponse.json({ error: 'คุณไม่สามารถลบบัญชีตัวเองได้' }, { status: 400 });
    }

    await db.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ message: 'ลบผู้ใช้งานสำเร็จแล้ว' }, { status: 200 });

  } catch (error: any) {
    console.error('Delete Error:', error);
    return NextResponse.json({ error: 'ไม่สามารถลบผู้ใช้งานได้' }, { status: 500 });
  }
}