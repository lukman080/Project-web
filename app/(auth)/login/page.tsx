"use client"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false) // เพิ่มสถานะ Loading เพื่อป้องกันการกดซ้ำ

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    // ส่งข้อมูลไปเช็คที่ lib/auth.ts
    const result = await signIn("credentials", {
      email: email,
      password: password,
      redirect: false, // ปิดการ redirect อัตโนมัติเพื่อให้เราจัดการเอง
    })

    if (result?.error) {
      setLoading(false)
      // ถ้า Error 401/500 จะเด้งมาตรงนี้
      alert("เข้าสู่ระบบไม่สำเร็จ! กรุณาเช็ค Username/Password หรือการเชื่อมต่อฐานข้อมูล")
    } else {
      // ถ้าผ่าน ให้วิ่งไปหน้าจัดการการบ้านทันที
      router.push("/")
      router.refresh()
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <form onSubmit={handleSubmit} className="bg-white/40 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/50 w-full max-w-sm flex flex-col gap-5">
        <div className="text-center mb-2">
          <h1 className="text-3xl font-black text-slate-800">Login</h1>
          <p className="text-slate-500 text-sm font-medium">Homework Management System</p>
        </div>
        
        <div className="flex flex-col gap-1">
          <label className="text-sm font-bold text-slate-600 ml-1">Email / Username</label>
          <input 
            name="email" 
            type="text" 
            placeholder="เช่น admin@test.com" 
            className="bg-white/60 border-2 border-white/20 p-4 rounded-2xl focus:outline-none focus:border-blue-400 transition-all text-slate-700" 
            required 
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-bold text-slate-600 ml-1">Password</label>
          <input 
            name="password" 
            type="password" 
            placeholder="••••••••" 
            className="bg-white/60 border-2 border-white/20 p-4 rounded-2xl focus:outline-none focus:border-blue-400 transition-all text-slate-700" 
            required 
          />
        </div>
        
        <button 
          disabled={loading}
          className={`p-4 rounded-2xl font-bold shadow-lg transition-all mt-2 text-white ${
            loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30 active:scale-95'
          }`}
        >
          {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
        </button>

        <p className="text-center text-xs text-slate-400 mt-2">
          ลืมรหัสผ่าน? ติดต่อผู้ดูแลระบบ
        </p>
      </form>
    </main>
  )
}