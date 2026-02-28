"use client";
import { registerUser } from "@/actions/authActions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // --- ส่วนที่เพิ่ม: State สำหรับควบคุม Success ป๊อปอัพ ---
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const result = await registerUser(formData);
    
    if (result.success) {
      // แทนที่ alert ด้วยการเปิด Modal
      setIsSuccessOpen(true);
    } else {
      alert(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans text-left relative">
      <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-sm flex flex-col gap-6 border border-slate-100 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center">
          <div className="bg-emerald-500 w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-2xl shadow-lg shadow-emerald-100">✨</div>
          <h1 className="text-3xl font-black text-slate-800">สมัครสมาชิก</h1>
          <p className="text-slate-500 text-sm mt-1">เริ่มต้นจัดการการเรียนให้เป็นระบบ</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Full Name</label>
            <input name="name" type="text" placeholder="ชื่อ-นามสกุล" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all font-medium text-slate-700" required />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email Address</label>
            <input name="email" type="email" placeholder="example@test.com" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all font-medium text-slate-700" required />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
            <input name="password" type="password" placeholder="รหัสผ่าน 6 ตัวขึ้นไป" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all font-medium text-slate-700" required />
          </div>
        </div>

        <button disabled={loading} type="submit" className={`w-full p-4 rounded-2xl font-bold shadow-xl shadow-emerald-100 transition-all text-white ${loading ? 'bg-slate-400' : 'bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98]'}`}>
          {loading ? "กำลังสร้างบัญชี..." : "ยืนยันการสมัคร"}
        </button>

        <div className="text-center pt-2">
          <p className="text-slate-500 text-sm">
            มีบัญชีอยู่แล้ว?{" "}
            <Link href="/login" className="text-emerald-600 font-black hover:underline underline-offset-4">
              กลับไปเข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </form>

      {/* --- ส่วนที่เพิ่ม: CUSTOM SUCCESS MODAL (ป๊อปอัพยืนยันหลังสมัครสำเร็จ) --- */}
      {isSuccessOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] p-10 max-w-md w-full text-center shadow-2xl border border-slate-100 scale-in-center animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-sm">
              🚀
            </div>
            <h3 className="text-2xl font-black mb-2 text-slate-900 tracking-tight">สมัครสมาชิกสำเร็จ!</h3>
            <p className="text-slate-500 mb-8 leading-relaxed font-medium">
              บัญชีของคุณพร้อมใช้งานแล้ว <br/>
            </p>
            
            <button 
              onClick={() => router.push("/login")} 
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-all uppercase text-xs tracking-widest active:scale-95"
            >
              เข้าสู่ระบบเลย
            </button>
          </div>
        </div>
      )}
    </div>
  );
}