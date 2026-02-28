"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: "Overview", path: "/admin/dashboard", icon: "📊" },
    { name: "Users", path: "/admin/users", icon: "👥" },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-100 h-screen sticky top-0 p-6 flex flex-col">
      <div className="mb-10 px-4">
        <h2 className="text-xl font-black text-slate-800 tracking-tighter">ADMIN <span className="text-blue-600">PANEL</span></h2>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-[12px] uppercase tracking-widest transition-all ${
              pathname === item.path 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-100" 
                : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
            }`}
          >
            <span>{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>

      <button 
        onClick={() => signOut({ callbackUrl: "/" })}
        className="mt-auto flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-[12px] uppercase tracking-widest text-rose-500 hover:bg-rose-50 transition-all text-left"
      >
        <span>🚪</span> Logout
      </button>
    </aside>
  );
}