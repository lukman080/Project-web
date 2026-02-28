"use client";
import { signIn } from "next-auth/react";
import { useState, useRef } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const fillAdminCredentials = () => {
    if (formRef.current) {
      const emailInput = formRef.current.elements.namedItem("email") as HTMLInputElement;
      const passwordInput = formRef.current.elements.namedItem("password") as HTMLInputElement;
      emailInput.value = "admin@test.com";
      passwordInput.value = "password123";
      toast.success("กรอกข้อมูลแอดมินให้แล้ว กรุณากด Sign In 🛡️");
    }
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", {
      email, 
      password, 
      redirect: false,
    });

    if (result?.error) {
      setLoading(false);
      toast.error("อีเมลหรือรหัสผ่านไม่ถูกต้อง ❌");
    } else {
      toast.success("เข้าสู่ระบบสำเร็จ! ✨");

      // ✨ จุดที่ปรับปรุง: ดึง Session จริงมาเช็ค Role ก่อน Redirect
      const res = await fetch('/api/auth/session');
      const session = await res.json();
      const userRole = session?.user?.role;

      if (userRole === "ADMIN") {
        window.location.replace("/admin/dashboard");
      } else {
        window.location.replace("/");
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans text-left">
      <form 
        ref={formRef}
        onSubmit={handleSubmit} 
        className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-sm flex flex-col gap-6 border border-slate-100 animate-in fade-in zoom-in-95 duration-500"
      >
        <div className="text-center">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-2xl shadow-lg shadow-blue-200">🔒</div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">เข้าสู่ระบบ</h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Homework Management System</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Email</label>
            <input name="email" type="email" placeholder="userman@test.com" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 focus:bg-white transition-all font-bold text-slate-700" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Password</label>
            <input name="password" type="password" placeholder="••••••••" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 focus:bg-white transition-all font-bold text-slate-700" required />
          </div>
        </div>

        <button disabled={loading} type="submit" className={`w-full p-4 rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all text-white text-xs ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'}`}>
          {loading ? "กำลังตรวจสอบ..." : "SIGN IN"}
        </button>

        <div className="space-y-4 text-center">
          <button type="button" onClick={fillAdminCredentials} className="text-[10px] font-black text-slate-300 hover:text-amber-500 uppercase tracking-widest transition-colors block mx-auto">
            เข้าสู่ระบบในฐานะผู้ดูแลระบบ (กรอกข้อมูลอัตโนมัติ)
          </button>
          <p className="text-slate-400 text-[11px] font-bold">
            ยังไม่มีบัญชีใช่ไหม?{" "}
            <Link href="/register" className="text-blue-600 font-black hover:underline underline-offset-4">สร้างบัญชีใหม่</Link>
          </p>
        </div>
      </form>
    </div>
  );
}