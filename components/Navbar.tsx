"use client";
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            {/* โลโก้ */}
            <Link 
              href={isAdmin ? "/admin/dashboard" : "/"} 
              className="text-2xl font-black text-blue-600 tracking-tight mr-10"
            >
              Homework<span className="text-slate-800">App</span>
            </Link>

            {/* เมนูหลัก (Desktop) */}
            <div className="hidden md:flex space-x-8 items-center">
              {/* ปุ่มหน้าแรก */}
              <Link 
                href={isAdmin ? "/admin/dashboard" : "/"} 
                className={`text-sm font-bold transition-colors ${
                  pathname === "/" || pathname === "/admin/dashboard" 
                  ? "text-blue-600" 
                  : "text-slate-500 hover:text-blue-600"
                }`}
              >
                หน้าแรก
              </Link>
              
              {/* แสดง "จัดการการบ้าน" เฉพาะ User ปกติ (ที่ไม่ใช่ Admin) */}
              {session && !isAdmin && (
                <Link 
                  href="/homework" 
                  className={`text-sm font-bold transition-colors ${
                    pathname === "/homework" 
                    ? "text-blue-600" 
                    : "text-slate-500 hover:text-blue-600"
                  }`}
                >
                  จัดการการบ้าน
                </Link>
              )}

              {/* ปุ่ม Admin Dashboard */}
              {session && isAdmin && (
                <Link 
                  href="/admin/dashboard" 
                  className={`text-sm font-black transition-colors px-4 py-2 rounded-xl border flex items-center gap-2 ${
                    pathname.startsWith("/admin")
                    ? "text-amber-600 bg-amber-50 border-amber-100"
                    : "text-slate-500 bg-slate-50 border-slate-100 hover:text-amber-600 hover:bg-amber-50"
                  }`}
                >
                  🛡️ แผงควบคุม ADMIN
                </Link>
              )}
            </div>
          </div>

          {/* ส่วนข้อมูล User ด้านขวา */}
          <div className="flex items-center gap-4">
            {status === "authenticated" && session?.user ? (
              <div className="flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-2xl border border-slate-100">
                <div className="w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center text-sm font-black shadow-md shadow-blue-100">
                  {session.user.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                </div>
                
                <div className="flex flex-col text-left">
                  <span className="hidden sm:block text-sm font-bold text-slate-700 leading-none">
                    {session.user.name || "User"}
                  </span>
                  {isAdmin && (
                    <span className="text-[9px] font-black text-amber-600 uppercase tracking-tighter">Administrator</span>
                  )}
                </div>

                <div className="h-4 w-[1px] bg-slate-200 mx-1"></div>

                <button 
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="text-xs font-black text-rose-500 hover:text-rose-600 uppercase tracking-wider transition-colors"
                >
                  Log Out
                </button>
              </div>
            ) : status === "loading" ? (
              <div className="h-10 w-32 bg-slate-100 animate-pulse rounded-2xl"></div>
            ) : (
              <Link 
                href="/login" 
                className="bg-blue-600 text-white px-6 py-2.5 rounded-2xl text-sm font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
              >
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}