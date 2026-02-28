import AdminSidebar from "@/components/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* 1. แสดง Sidebar ที่คุณเพิ่งสร้างไว้ด้านซ้ายมือ */}
      <AdminSidebar />

      {/* 2. ส่วนเนื้อหา (Content) ที่จะเปลี่ยนไปตามหน้าที่คุณคลิก */}
      <main className="flex-1 overflow-y-auto">
        {/* ตรงนี้คือจุดที่หน้า Dashboard หรือ Users จะมาโชว์ */}
        <div className="min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}