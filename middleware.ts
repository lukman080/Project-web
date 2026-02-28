// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAdminPage = req.nextUrl.pathname.startsWith("/admin");

    // ตรวจสอบสิทธิ์: ถ้าพยายามเข้าหน้า Admin แต่ Role ใน Token ไม่ใช่ ADMIN
    // ระบบจะทำการ Redirect กลับไปหน้าแรก (/) ทันที
    if (isAdminPage && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  },
  {
    callbacks: {
      // ตรวจสอบว่าต้องผ่านการ Login (มี Token) ก่อนเท่านั้น
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = { 
  matcher: ["/admin/:path*", "/dashboard/:path*"] 
};