"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { getAllHomeworks, deleteHomework } from '@/actions/adminActions';
import toast from 'react-hot-toast';

export default function AdminHomeworkPage() {
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchHomeworks = async () => {
    setLoading(true);
    const data = await getAllHomeworks();
    setHomeworks(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchHomeworks(); }, []);

  // ระบบค้นหาหัวข้องาน
  const filteredHomeworks = useMemo(() => {
    return homeworks.filter(hw => 
      hw.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hw.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [homeworks, searchQuery]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`⚠️ ยืนยันการลบงาน: "${title}" ใช่หรือไม่?`)) return;
    
    const result = await deleteHomework(id);
    if (result.success) {
      toast.success("ลบเนื้อหาที่ไม่เหมาะสมเรียบร้อย ✨");
      fetchHomeworks();
    } else {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-[#F8FAFC] text-left">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Content <span className="text-rose-600">Moderation</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">
            จัดการการบ้านและเนื้อหาที่ไม่เหมาะสม
          </p>
        </div>
        <button onClick={fetchHomeworks} className="bg-white border border-slate-200 text-slate-600 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-sm active:scale-95 transition-all">
          🔄 Refresh List
        </button>
      </div>

      <div className="relative mb-6">
        <span className="absolute left-6 top-1/2 -translate-y-1/2 opacity-40">🔍</span>
        <input 
          type="text" 
          placeholder="ค้นหาตามชื่อวิชา หรือผู้โพสต์..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[30px] font-bold text-slate-700 shadow-sm outline-none focus:ring-4 focus:ring-rose-500/5 transition-all"
        />
      </div>

      <div className="bg-white shadow-sm rounded-[40px] overflow-hidden border border-slate-100">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/50">
            <tr>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">หัวข้องาน / รายละเอียด</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">ผู้โพสต์</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">ระดับความสำคัญ</th>
              <th className="px-8 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest pr-12">จัดการ</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-50">
            {loading ? (
              <tr><td colSpan={4} className="py-20 text-center font-black text-slate-300 animate-pulse uppercase">Syncing Homeworks...</td></tr>
            ) : filteredHomeworks.length > 0 ? (
              filteredHomeworks.map((hw) => (
                <tr key={hw.id} className="hover:bg-rose-50/10 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="text-base font-black text-slate-800 tracking-tight">{hw.title}</div>
                    <div className="text-[11px] text-slate-400 font-bold line-clamp-1 italic">{hw.description || 'No description provided'}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-bold text-slate-700">{hw.user?.name || 'Anonymous'}</div>
                    <div className="text-[10px] text-slate-400 font-medium">{hw.user?.email}</div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-3 py-1 text-[9px] font-black rounded-lg uppercase tracking-widest ${hw.priority === 'high' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-400'}`}>
                      {hw.priority}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right pr-12">
                    <button 
                      onClick={() => handleDelete(hw.id, hw.title)}
                      className="opacity-0 group-hover:opacity-100 bg-rose-50 text-rose-500 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={4} className="py-20 text-center font-black text-slate-300 uppercase">ไม่พบรายการการบ้าน 🔎</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}