"use client"
import { registerUser } from "@/actions/authActions"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Link from "next/link"

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const result = await registerUser(formData)
    
    if (result.success) {
      alert("สมัครสมาชิกสำเร็จ!")
      router.push("/login")
    } else {
      alert(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm flex flex-col gap-5">
        <h1 className="text-3xl font-black text-center text-slate-800">Sign Up</h1>
        
        <input name="name" placeholder="ชื่อของคุณ" className="border-2 p-4 rounded-2xl focus:border-blue-500 outline-none" required />
        <input name="email" type="email" placeholder="อีเมล" className="border-2 p-4 rounded-2xl focus:border-blue-500 outline-none" required />
        <input name="password" type="password" placeholder="รหัสผ่าน" className="border-2 p-4 rounded-2xl focus:border-blue-500 outline-none" required />
        
        <button 
          disabled={loading}
          className={`p-4 rounded-2xl font-bold text-white transition-all ${loading ? 'bg-slate-400' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {loading ? "กำลังบันทึก..." : "ยืนยันการสมัคร"}
        </button>

        <p className="text-center text-sm">
          มีบัญชีอยู่แล้ว? <Link href="/login" className="text-blue-600 font-bold">เข้าสู่ระบบ</Link>
        </p>
      </form>
    </div>
  )
}