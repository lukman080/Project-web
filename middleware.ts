import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: { 
    // ถ้าไม่มี token (ไม่ได้ Login) ระบบจะไล่ไปหน้า Login อัตโนมัติ
    authorized: ({ token }) => !!token 
  }
})

export const config = { 
  matcher: [
    "/",               // บังคับ Login สำหรับหน้าแรก (หน้า Homework ใหม่)
    "/admin/:path*",   // คุ้มครองหน้า Admin
    "/actions/:path*"  // คุ้มครองเส้นทาง Actions
  ] 
}