"use client";

import { getHomeworks, deleteHomework, editHomework } from "@/actions/homeworkActions";
import { useSession } from "next-auth/react";
import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";

export default function HomeworkPage() {
  const { data: session } = useSession();
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    deadline: "",
    subject: "",
    priority: ""
  });

  const loadHomeworks = async () => {
    const data = await getHomeworks();
    setHomeworks(data);
  };

  useEffect(() => { loadHomeworks(); }, []);

  const filteredHomeworks = useMemo(() => {
    return homeworks.filter((hw) => 
      hw.subject?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      hw.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, homeworks]);

  const getPriorityInfo = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high': return { label: 'Urgent', color: 'text-red-600 bg-red-50' };
      case 'medium': return { label: 'Medium', color: 'text-amber-600 bg-amber-50' };
      default: return { label: 'Normal', color: 'text-slate-500 bg-slate-100' };
    }
  };

  const openEditModal = (hw: any) => {
    setEditingId(hw.id);
    setEditForm({
      title: hw.title || "",
      description: hw.description || "",
      deadline: hw.dueDate ? new Date(hw.dueDate).toISOString().split('T')[0] : "",
      subject: hw.subject || "",
      priority: hw.priority || "low"
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    const result = await editHomework(editingId, editForm);
    if (result?.success) {
      toast.success("Successfully updated", {
  style: {
    borderRadius: '12px',
    fontWeight: '600',
    fontSize: '14px',
    padding: '16px',
  },
});
      setIsEditModalOpen(false);
      loadHomeworks();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-12">
        
        {/* Header: เรียบง่ายแต่ทรงพลัง */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Task <span className="text-indigo-600">Management</span>
            </h1>
            <p className="text-slate-500 text-sm mt-1 font-medium">
              จัดการและติดตามความก้าวหน้าทางการเรียนของคุณ
            </p>
          </div>
          
          <div className="relative w-full md:w-72">
            <input 
              type="text" 
              placeholder="Search by title or subject..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 py-2.5 pl-10 pr-4 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
            />
            <span className="absolute left-3.5 top-2.5 text-slate-400">🔍</span>
          </div>
        </header>

        {/* Task Table-like List: ดูเป็นระเบียบแบบมืออาชีพ */}
        <div className="space-y-3">
          {filteredHomeworks.length > 0 ? filteredHomeworks.map((hw) => {
            const pInfo = getPriorityInfo(hw.priority);
            const isCompleted = hw.status === "completed";

            return (
              <div 
                key={hw.id} 
                className={`group bg-white border rounded-2xl p-5 flex flex-col md:flex-row items-center gap-6 transition-all hover:shadow-md ${
                  isCompleted ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'
                }`}
              >
                {/* Info Section */}
                <div className="flex-1 w-full space-y-2">
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${pInfo.color}`}>
                      {pInfo.label}
                    </span>
                    <h3 className={`text-lg font-bold tracking-tight ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {hw.title}
                    </h3>
                  </div>
                  
                  <p className={`text-sm leading-relaxed line-clamp-1 ${isCompleted ? 'text-slate-300' : 'text-slate-600 font-medium'}`}>
                    {hw.description || "No description provided."}
                  </p>

                  <div className="flex items-center gap-5 text-[12px] font-semibold text-slate-400">
                    <span className="flex items-center gap-1.5">📅 {hw.dueDate ? new Date(hw.dueDate).toLocaleDateString('th-TH') : 'No date'}</span>
                    <span className="flex items-center gap-1.5 text-indigo-500/80">📚 {hw.subject || 'General'}</span>
                    {isCompleted && <span className="text-emerald-600 font-bold ml-auto">ส่งงานเรียบร้อย ✓</span>}
                  </div>
                </div>

                {/* Actions: ปุ่มสมส่วน ไม่แย่งความสนใจ */}
                <div className="flex gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                  <button 
                    onClick={() => openEditModal(hw)} 
                    className="flex-1 md:flex-none px-5 py-2 text-sm font-bold text-slate-600 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors"
                  >
                    Edit
                  </button>
                 
<button 
  onClick={async () => {
    if (window.confirm("คุณแน่ใจหรือไม่ว่าต้องการลบงานนี้?")) {
      const result = await deleteHomework(hw.id);
      if (result?.success) {
        toast.success("ลบรายการเรียบร้อย", { style: { borderRadius: '12px' } });
        loadHomeworks();
      }
    }
  }} 
  className="flex-1 md:flex-none px-5 py-2 text-sm font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors"
>
  Delete
</button>
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <p className="text-slate-400 font-semibold uppercase tracking-widest text-xs">
ไม่มีการบันทึกงาน</p>
            </div>
          )}
        </div>
      </div>

      {/* --- Professional Edit Modal --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border border-slate-200">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">ข้อมูลงาน</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="p-8 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Title</label>
                  <input value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-sm font-semibold focus:border-indigo-500 outline-none transition-all"/>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Due Date</label>
                  <input type="date" value={editForm.deadline} onChange={e => setEditForm({...editForm, deadline: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-sm font-semibold focus:border-indigo-500 outline-none transition-all"/>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Subject</label>
                  <input value={editForm.subject} onChange={e => setEditForm({...editForm, subject: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-sm font-semibold focus:border-indigo-500 outline-none transition-all"/>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Priority</label>
                  <select value={editForm.priority} onChange={e => setEditForm({...editForm, priority: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-sm font-semibold focus:border-indigo-500 outline-none transition-all">
                    <option value="low">Normal</option>
                    <option value="medium">Medium</option>
                    <option value="high">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Notes</label>
                <textarea 
                  value={editForm.description} 
                  onChange={e => setEditForm({...editForm, description: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-semibold outline-none focus:border-indigo-500 min-h-[100px] resize-none"
                  placeholder="Additional details..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button onClick={() => setIsEditModalOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">Cancel</button>
                <button onClick={handleSaveEdit} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all">Update Task</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}