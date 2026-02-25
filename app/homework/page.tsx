"use client";

import {
  getHomeworks,
  updateHomeworkStatus,
  deleteHomework,
  editHomework
} from "@/actions/homeworkActions";
import { useSession } from "next-auth/react";
import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";

// ฟังก์ชันกำหนดสี Badge ความสำคัญ
const getPriorityStyles = (priority: string) => {
  const p = priority?.toLowerCase();
  switch (p) {
    case 'high':
    case 'สำคัญมาก': 
      return "bg-rose-50 text-rose-600 border-rose-100";
    case 'medium':
    case 'สำคัญ': 
      return "bg-amber-50 text-amber-600 border-amber-100";
    default: 
      return "bg-blue-50 text-blue-600 border-blue-50";
  }
};

export default function HomeworkPage() {
  const { data: session } = useSession();
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // States สำหรับ Modal แก้ไขงาน
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    subject: "",
    priority: "ปกติ",
    dueDate: ""
  });

  // States สำหรับ Modal ลบงาน
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // โหลดข้อมูลการบ้าน
  const loadHomeworks = async () => {
    const data = await getHomeworks();
    setHomeworks(data);
  };

  useEffect(() => {
    loadHomeworks();
  }, []);

  // ระบบค้นหางาน
  const filteredHomeworks = useMemo(() => {
    return homeworks.filter((hw) =>
      hw.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hw.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, homeworks]);

  // เริ่มการแก้ไข (แปลงค่าและเปิด Pop-up)
  const startEdit = (hw: any) => {
    let pDisplay = hw.priority;
    if (pDisplay === "high") pDisplay = "สำคัญมาก";
    if (pDisplay === "medium") pDisplay = "สำคัญ";
    if (pDisplay === "low" || !pDisplay) pDisplay = "ปกติ";

    setEditForm({
      title: hw.title || "",
      description: hw.description || "",
      subject: hw.subject || "",
      priority: pDisplay,
      dueDate: hw.dueDate ? new Date(hw.dueDate).toISOString().split('T')[0] : ""
    });
    setEditingId(hw.id);
  };

  // บันทึกการแก้ไข
  const handleSaveEdit = async () => {
    if (!editingId) return;
    const result = await editHomework(editingId, editForm);
    if (result?.success) {
      toast.success("อัปเดตข้อมูลเรียบร้อย! ✨");
      setEditingId(null);
      loadHomeworks(); // โหลดใหม่เพื่อซิงค์ข้อมูล
    } else {
      toast.error(result?.error || "ไม่สามารถบันทึกได้");
    }
  };

  // อัปเดตสถานะงาน (ติ๊กถูก)
  const handleStatusUpdate = async (id: string, currentStatus: string) => {
    const result = await updateHomeworkStatus(id, currentStatus);
    if (result?.success) {
      toast.success("อัปเดตสถานะงานแล้ว ✅");
      loadHomeworks();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 font-sans">
      <div className="max-w-4xl mx-auto p-6 pt-16">
        
        {/* Header */}
        <div className="mb-8 text-left">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">
            Manage <span className="text-blue-600">Tasks</span>
          </h1>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
            ยินดีต้อนรับคุณ {session?.user?.name || 'User'} 🧑‍💻
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-10">
          <input
            type="text"
            placeholder="ค้นหาตามวิชา หรือ หัวข้อ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-100 py-5 px-8 rounded-[24px] shadow-sm outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 font-bold text-slate-700 placeholder:text-slate-300 transition-all"
          />
        </div>

        {/* Task List Section */}
        <div className="space-y-4">
          {filteredHomeworks.length > 0 ? (
            filteredHomeworks.map((hw) => (
              <div key={hw.id} className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-all hover:shadow-md">
                <div className="flex-1 flex items-start gap-4 text-left">
                  <button
                    onClick={() => handleStatusUpdate(hw.id, hw.status)}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shrink-0 mt-1 ${
                      hw.status === 'completed' ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-slate-100 text-slate-400'     //****ปุ่มอัพเดทสถานะ
                    }`}
                  >
                    {hw.status === 'completed' ? '✓' : '○'}
                  </button> 
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-md border ${getPriorityStyles(hw.priority)}`}>
                        {hw.priority === 'high' || hw.priority === 'สำคัญมาก' ? '🔴 สำคัญมาก' : 
                         hw.priority === 'medium' || hw.priority === 'สำคัญ' ? '🟡 สำคัญ' : '🔵 ปกติ'}
                      </span>
                      <span className="text-[9px] font-black uppercase px-2 py-1 rounded-md bg-slate-100 text-slate-500 border border-slate-200">
                        📚 {hw.subject || 'ทั่วไป'}
                      </span>
                    </div>
                    <h3 className={`text-xl font-black tracking-tight ${hw.status === 'completed' ? 'text-slate-300 line-through' : 'text-slate-800'}`}>
                      {hw.title}
                    </h3>
                    <p className="text-sm text-slate-400 font-bold mt-1 uppercase">
                      📅 กำหนดส่ง: {hw.dueDate ? new Date(hw.dueDate).toLocaleDateString('th-TH') : 'ไม่ระบุ'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(hw)} className="px-5 py-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all font-bold text-xs">แก้ไข</button>
                  <button onClick={() => setDeleteTarget(hw)} className="px-5 py-3 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all font-bold text-xs">ลบ</button>
                </div>
              </div>
            ))
          ) : (
            /* กรณีค้นหาไม่พบ */
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200 animate-in fade-in duration-500">
              <div className="text-6xl mb-4 opacity-20">🔎</div>
              <h3 className="text-xl font-black text-slate-800 mb-1">ไม่พบรายการงานที่คุณค้นหา</h3>
              <p className="text-slate-400 font-bold text-sm">ลองค้นหาด้วยคำอื่น หรือตรวจสอบตัวสะกดอีกครั้ง</p>
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm("")}
                  className="mt-6 px-6 py-2 bg-slate-100 text-slate-600 rounded-full font-black text-xs hover:bg-slate-200 transition-all"
                >
                  ล้างการค้นหา
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* --- POP-UP MODAL สำหรับแก้ไขงาน --- */}
      {editingId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 text-left">
            {/* Modal Header */}
            <div className="bg-blue-600 p-8 text-white flex justify-between items-center">
               <div>
                  <h2 className="text-2xl font-black tracking-tight">แก้ไขข้อมูลงาน</h2>
                  <p className="text-blue-100 text-sm font-bold opacity-80">UPDATE TASK DETAILS</p>
               </div>
               <button onClick={() => setEditingId(null)} className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">✕</button>
            </div>

            {/* Modal Body */}
            <div className="p-8 space-y-5">
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">หัวข้อเรื่อง</label>
                    <input
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl font-bold text-slate-800 outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">วิชา</label>
                    <input
                      value={editForm.subject}
                      onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl font-bold text-blue-600 outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
               </div>

               <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">รายละเอียดเพิ่มเติม</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl text-sm min-h-[100px] outline-none focus:border-blue-500 transition-all"
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">ความสำคัญ</label>
                    <select
                      value={editForm.priority}
                      onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl text-sm font-bold outline-none focus:border-blue-500 transition-all"
                    >
                      <option value="สำคัญมาก">🔴 สำคัญมาก</option>
                      <option value="สำคัญ">🟡 สำคัญ</option>
                      <option value="ปกติ">🔵 ปกติ</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">กำหนดส่ง</label>
                    <input
                      type="date"
                      value={editForm.dueDate}
                      onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl text-sm font-bold outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
               </div>

               <button 
                  onClick={handleSaveEdit} 
                  className="w-full py-5 bg-green-500 hover:bg-green-600 text-white rounded-[24px] font-black shadow-lg shadow-green-100 transition-all mt-4"
                >
                  ยืนยันการบันทึกข้อมูล ✨
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-[380px] rounded-[40px] shadow-2xl p-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center text-3xl mb-6 border border-rose-100 shadow-inner">🗑️</div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">ลบรายการงาน?</h3>
            <p className="text-slate-500 font-medium italic mb-10">"{deleteTarget.title}"</p>
            <div className="grid grid-cols-2 gap-3 w-full">
              <button onClick={() => setDeleteTarget(null)} className="py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold">ยกเลิก</button>
              <button
                onClick={async () => {
                  setIsDeleting(true);
                  const result = await deleteHomework(deleteTarget.id);
                  if (result?.success) {
                    toast.success("ลบรายการเรียบร้อย");
                    setDeleteTarget(null);
                    loadHomeworks();
                  }
                  setIsDeleting(false);
                }}
                disabled={isDeleting}
                className="py-4 bg-rose-500 text-white rounded-2xl font-black shadow-lg shadow-rose-100"
              >
                {isDeleting ? 'กำลังลบ...' : 'ลบเลย'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}