// app/api/admin/users/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.findMany();
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json({ error: "ดึงข้อมูลล้มเหลว" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    const newUser = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name ?? "Unknown", // ใช้ ?? เพื่อป้องกันค่า null
        password: "defaultpassword123",
        role: (body.role as any) || "USER", // หลอก TypeScript นิดหน่อยเรื่อง Enum
      },
    });

    return NextResponse.json(newUser);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "เพิ่มล้มเหลว" }, { status: 500 });
  }
}