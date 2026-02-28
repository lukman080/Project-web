"use client";

// เพิ่ม restoreHomework เข้ามาใน import
import { getAllUsers, deleteHomework, restoreHomework } from "@/actions/adminActions";
import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isTasksModalOpen, setIsTasksModalOpen] = useState(false);
  const [selectedUserTasks, setSelectedUserTasks] = useState<any>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data || []);
      
      if (selectedUserTasks) {
        const updatedUser = data?.find((u: any) => u.id === selectedUserTasks.id);
        setSelectedUserTasks(updatedUser || null);
      }
    } catch (error) {
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // ฟังก์ชันลบงาน (Soft Delete)
  const handleDeleteTask = async (taskId: string) => {
    try {
      const result = await deleteHomework(taskId);
      if (result.success) {
        toast.success("ย้ายงานไปที่ถังขยะแล้ว 🗑️", {
          style: { borderRadius: '20px', background: '#333', color: '#fff', fontWeight: 'bold' }
        });
        await loadData(); 
      } else {
        toast.error(result.error || "ลบไม่สำเร็จ");
      }
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  // ✨ ฟังก์ชันกู้คืนงาน
  const handleRestoreTask = async (taskId: string) => {
    try {
      const result = await restoreHomework(taskId);
      if (result.success) {
        toast.success("กู้คืนงานสำเร็จ! ✨", {
          style: { borderRadius: '20px', background: '#059669', color: '#fff', fontWeight: 'bold' }
        });
        await loadData();
      } else {
        toast.error(result.error || "กู้คืนไม่สำเร็จ");
      }
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, users]);

  const handleViewTasks = (user: any) => {
    setSelectedUserTasks(user);
    setIsTasksModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 text-left font-sans relative">
      <div className="max-w-6xl mx-auto p-6 pt-16">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              User <span className="text-blue-600">Database</span>
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-8 h-[2px] bg-blue-600 rounded-full"></span>
              <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">
               ระบบการจัดการและติดตาม
              </p>
            </div>
          </div>

          <div className="relative group w-full md:w-80">
            <input 
              type="text" 
              placeholder="Search user or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 py-4 pl-6 pr-12 rounded-2xl shadow-sm outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 font-bold text-slate-600 transition-all placeholder:text-slate-300"
            />
            <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors">🔍</span>
          </div>
        </div>

        {/* --- User Table Section --- */}
        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xl shadow-slate-200/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">โปรไฟล์ผู้ใช้</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">การมอบหมายงาน</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-12">ตรวจสอบ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-blue-50/30 transition-all duration-300">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center font-black text-slate-400 text-lg shadow-inner">
                          {user.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <div className="font-black text-slate-800 text-base leading-none mb-1 group-hover:text-blue-600 transition-colors">{user.name}</div>
                          <div className="text-xs text-slate-400 font-medium tracking-tight">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <div className="inline-flex flex-col items-center justify-center px-4 py-2 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                        <span className="font-black text-blue-600 text-lg leading-none">
                          {user.homeworks?.filter((h: any) => !h.deletedAt).length || 0}
                        </span>
                        <span className="text-[9px] font-bold text-blue-400 uppercase mt-1 tracking-tighter">
งานของผู้ใช้</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right pr-12">
                      <button 
                        onClick={() => handleViewTasks(user)}
                        className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-200 transition-all active:scale-95"
                      >
                        View 
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* --- Enhanced Tasks Modal --- */}
        {isTasksModalOpen && selectedUserTasks && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[#FDFDFD] rounded-[48px] w-full max-w-2xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col scale-in-center animate-in zoom-in-95">
              
              <div className="p-10 pb-6 flex justify-between items-start">
                <div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Assignments</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <p className="text-slate-400 font-bold text-xs">Tracking: {selectedUserTasks.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsTasksModalOpen(false)} 
                  className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all shadow-sm"
                >
                  ✕
                </button>
              </div>

              <div className="px-10 py-4 overflow-y-auto flex-1 space-y-8">
                
                {/* 🟢 ส่วนที่ 1: รายการงานปกติ (Active) */}
                <div className="space-y-5">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Active Tasks</h4>
                  {selectedUserTasks.homeworks?.filter((t: any) => !t.deletedAt).length > 0 ? (
                    selectedUserTasks.homeworks.filter((t: any) => !t.deletedAt).map((task: any) => (
                      <div key={task.id} className="relative p-7 bg-white border border-slate-100 rounded-[32px] shadow-sm hover:shadow-md hover:border-blue-100 transition-all group overflow-hidden">
                        
                        <button 
                          onClick={() => setDeleteTargetId(task.id)}
                          className="absolute top-5 right-28 w-10 h-10 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                          title="ลบงานนี้"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </button>

                        <div className="absolute top-6 right-6 flex items-center gap-2">
                          <div className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                            task.completed ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                            {task.completed ? '● Completed' : '○ Pending'}
                          </div>
                        </div>

                        <div className="flex gap-4 mb-6">
                          <div className={`w-1.5 rounded-full ${task.priority === 'HIGH' ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]' : task.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{task.subject}</span>
                              <span className="text-slate-300">•</span>
                              <span className={`text-[10px] font-black uppercase ${task.priority === 'HIGH' ? 'text-rose-500' : task.priority === 'MEDIUM' ? 'text-amber-500' : 'text-slate-400'}`}>
                                {task.priority || 'NORMAL'}
                              </span>
                            </div>
                            <h4 className="text-xl font-black text-slate-800 leading-tight group-hover:text-blue-600 transition-colors">{task.title}</h4>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-slate-50/50 rounded-3xl border border-slate-50">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">Target Deadline</span>
                            <span className="text-sm font-black text-slate-700">
                              📅 {new Date(task.dueDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                          <div className="flex flex-col border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-4">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">Job Description</span>
                            <span className="text-xs font-bold text-slate-500 leading-relaxed line-clamp-2 italic italic">
                              {task.description || "ไม่มีคำอธิบายเพิ่มเติม"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 bg-slate-50/50 rounded-[32px] border-2 border-dashed border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-widest">
                      
ไม่มีการมอบหมายงานที่กำลังดำเนินอยู่
                    </div>
                  )}
                </div>

                {/* 🔴 ส่วนที่ 2: รายการที่ถูกลบ (Trash / Deleted) */}
                {selectedUserTasks.homeworks?.some((t: any) => t.deletedAt) && (
                  <div className="mt-8 pt-8 border-t-2 border-dashed border-slate-100 space-y-4">
                    <div className="flex items-center gap-2 ml-2">
                      <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                      <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em]">
เพิ่งลบd</h4>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3">
                      {selectedUserTasks.homeworks.filter((t: any) => t.deletedAt).map((task: any) => (
                        <div key={task.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-[24px] border border-slate-100 group transition-all">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-400 line-through decoration-slate-300">{task.title}</span>
                            <span className="text-[9px] text-slate-400 font-medium italic">ลบเมื่อ: {new Date(task.deletedAt).toLocaleString('th-TH')}</span>
                          </div>
                          <button 
                            onClick={() => handleRestoreTask(task.id)}
                            className="px-5 py-2 bg-white text-emerald-600 text-[10px] font-black uppercase rounded-xl border border-emerald-100 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all shadow-sm active:scale-95"
                          >
                            กู้คืนงาน
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-10 pt-6">
                <button 
                  onClick={() => setIsTasksModalOpen(false)} 
                  className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-[0.98]"
                >
                  ปิดหน้าต่าง
                </button>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* --- Custom Delete Confirmation Modal --- */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] p-10 max-w-sm w-full shadow-2xl scale-in-center animate-in zoom-in-95">
            <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center text-4xl mb-6 mx-auto">
              🗑️
            </div>
            <h3 className="text-2xl font-black text-slate-900 text-center mb-2 leading-tight">ยืนยันการลบ?</h3>
            <p className="text-slate-500 text-center font-bold text-sm mb-8 leading-relaxed">
              งานนี้จะถูกย้ายไปที่ถังขยะ <br/>
              <span className="text-rose-500 text-[10px] uppercase tracking-tighter italic">* คุณสามารถกู้คืนได้ในภายหลัง</span>
            </p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-slate-200 transition-all"
              >
                ยกเลิก
              </button>
              <button 
                onClick={() => {
                  handleDeleteTask(deleteTargetId);
                  setDeleteTargetId(null);
                }}
                className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-rose-600 shadow-lg shadow-rose-200 transition-all active:scale-95"
              >
                ยืนยันลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}