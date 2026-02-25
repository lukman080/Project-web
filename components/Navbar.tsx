"use client"
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-blue-600">
              HomeworkApp
            </Link>
            <div className="hidden md:block ml-10 space-x-4">
              <Link href="/" className="text-gray-700 hover:text-blue-600">หน้าแรก</Link>
              <Link href="/homework" className="text-gray-700 hover:text-blue-600">จัดการการบ้าน</Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <>
                <span className="text-sm text-gray-600">{session.user?.name}</span>
                <button 
                  onClick={() => signOut()}
                  className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition"
                >
                  ออกจากระบบ
                </button>
              </>
            ) : (
              <Link href="/login" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}