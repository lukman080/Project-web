import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar"; 
import AuthProvider from "../components/AuthProvider";
import { Toaster } from "react-hot-toast"; 

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My Homework App",
  description: "ระบบบันทึกการบ้านสุดเจ๋ง",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {/* แก้ไขตำแหน่งจาก top-right เป็น top-center */}
        <Toaster 
  position="top-center" 
  reverseOrder={false}
  toastOptions={{
    duration: 3000,
    // ปรับสไตล์ให้ "ใหญ่" และ "ชัด"
    style: {
      borderRadius: '20px',      // โค้งมนแบบพรีเมียม
      background: '#1e293b',    // สีน้ำเงินเข้มเกือบดำ (Slate 800) ดูแพงกว่าดำสนิท
      color: '#fff',
      fontSize: '20px',         // ขยายตัวอักษรให้ใหญ่ขึ้น (จากเดิม 16px)
      fontWeight: 'bold',       // เน้นตัวหนา
      padding: '24px 40px',     // เพิ่มความกว้างและความสูงให้กล่องดูใหญ่ขึ้น
      maxWidth: '600px',        // กำหนดความกว้างสูงสุด
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', // เพิ่มเงาให้ดูเหมือนลอยออกมาจริงๆ
      border: '2px solid #334155', // เพิ่มขอบให้ดูคมชัดขึ้น
    },
    // ปรับเฉพาะอันที่สำเร็จ (Success) ให้เด่นขึ้น
    success: {
      iconTheme: {
        primary: '#22c55e', // สีเขียวสว่าง
        secondary: '#fff',
      },
    },
    // ปรับเฉพาะอันที่ผิดพลาด (Error)
    error: {
      iconTheme: {
        primary: '#ef4444', // สีแดงสว่าง
        secondary: '#fff',
      },
    },
  }} 
/>
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}