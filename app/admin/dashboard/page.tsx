"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { deleteUser, updateUserRole, getAllUsers, createUser, updateUser } from '@/actions/adminActions';
import toast from 'react-hot-toast';

// --- 1. กำหนด Type สำหรับผลลัพธ์จาก Action เพื่อกันตัวแดง ---
interface ActionResult {
  success: boolean;
  data?: any;
  error?: string;
}

// --- 2. Component Modal สำหรับเพิ่ม/แก้ไข (Update ใหม่ล่าสุด) ---
interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: any | null;
  onRefresh: () => void;
  setSearchQuery: (query: string) => void; // <--- เพิ่มบรรทัดนี้
}

function UserFormModal({ isOpen, onClose, userData, onRefresh, setSearchQuery }: UserFormModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('USER');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // อัปเดตข้อมูลในช่อง Input เมื่อเปิด Modal
  useEffect(() => {
    if (userData) {
      setName(userData.name || '');
      setEmail(userData.email || '');
      setRole(userData.role || 'USER');
      setPassword(''); 
    } else {
      setName('');
      setEmail('');
      setRole('USER');
      setPassword(''); 
    }
  }, [userData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    // Validation เบื้องต้น
    if (!name || !email || (!userData && !password)) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน ✏️");
      return;
    }

    setIsSubmitting(true);
    try {
      let result: ActionResult;

      if (userData) {
        // กรณีแก้ไข: ส่งเฉพาะข้อมูลที่ไม่ใช่ Password
        result = await updateUser(userData.id, { name, email, role }) as ActionResult;
      } else {
        // กรณีเพิ่มใหม่: ส่ง Password ไปด้วย
        result = await createUser({ name, email, role, password }) as ActionResult;
      }

      if (result.success) {
        toast.success(userData ? "อัปเดตสำเร็จ ✨" : "สร้างผู้ใช้ใหม่สำเร็จ ✨");
        setSearchQuery(""); // <--- เพิ่มบรรทัดนี้เพื่อให้รายชื่อใหม่โชว์ทันที
        onRefresh();
        onClose();
      } else {
        toast.error(result.error || "เกิดข้อผิดพลาด");
      }
    } catch (error) {
      toast.error("ระบบขัดข้อง กรุณาลองใหม่");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-200 text-left">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md p-10 transform animate-in zoom-in-95 duration-200 border border-white/20">
        <h3 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">
          {userData ? '🛡️ แก้ไขข้อมูล' : '➕ เพิ่มผู้ใช้ใหม่'}
        </h3>
        
        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ชื่อ-นามสกุล</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-2 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" placeholder="Full Name" />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">อีเมล</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full mt-2 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" placeholder="email@example.com" />
          </div>
          
          {!userData && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">รหัสผ่าน</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mt-2 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" placeholder="6 ตัวขึ้นไป" />
            </div>
          )}

          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">บทบาท</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full mt-2 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none cursor-pointer">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4 mt-10">
          <button onClick={onClose} disabled={isSubmitting} className="flex-1 px-6 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-200">ยกเลิก</button>
          <button onClick={handleSubmit} disabled={isSubmitting} className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all">
            {isSubmitting ? 'SAVING...' : 'บันทึก'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- 3. หน้าหลัก Admin Dashboard ---
export default function AdminDashboardPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState(""); 
  const [loading, setLoading] = useState(true);

  const [isDelModalOpen, setIsDelModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ id: string, email: string } | null>(null);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  // 1. เพิ่มฟังก์ชัน Refresh ที่จะล้างทั้ง Search และดึงข้อมูลใหม่
  const handleFullRefresh = useCallback(async () => {
    setLoading(true);
    setSearchQuery(""); // ล้างค่าค้นหาเพื่อให้ข้อมูลใหม่โรากฎ
    try {
      const data = await getAllUsers() as any[];
      setUsers(data || []);
    } catch (error) {
      toast.error("ไม่สามารถดึงข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. ฟังก์ชัน fetch ทั่วไป (ใช้ตอนเปลี่ยน Role หรือ Delete)
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllUsers() as any[];
      setUsers(data || []);
    } catch (error) {
      toast.error("ไม่สามารถดึงข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
  // ระบบค้นหา (Search Filter)
  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter((user) => {
      const term = searchQuery.toLowerCase();
      return (
        user.name?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.role?.toLowerCase().includes(term)
      );
    });
  }, [users, searchQuery]);

  const handleDeleteClick = (id: string, email: string) => {
    setUserToDelete({ id, email });
    setIsDelModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDelModalOpen(false);
    
    const result = await deleteUser(userToDelete.id) as ActionResult;
    
    if (result.success) {
      toast.success("ลบผู้ใช้เรียบร้อยแล้ว 🗑️");
      fetchUsers();
    } else {
      toast.error(result.error || "ลบไม่สำเร็จ");
    }
  };

  const handleToggleRole = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    const result = await updateUserRole(id, newRole) as ActionResult;
    if (result.success) {
      toast.success(`เปลี่ยนสิทธิ์เป็น ${newRole} สำเร็จ`);
      fetchUsers();
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-[#F8FAFC] text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Admin <span className="text-blue-600">Console</span></h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">จัดการข้อมูลและสิทธิ์เข้าใช้งานของผู้ใช้ทั้งหมด</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button onClick={() => { setSelectedUser(null); setIsFormModalOpen(true); }} className="flex-1 md:flex-none bg-blue-600 text-white px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-200 active:scale-95 transition-all">
            ➕ เพิ่มผู้ใช้ใหม่
          </button>
          <button onClick={fetchUsers} className="bg-white border border-slate-200 text-slate-600 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-sm active:scale-95 transition-all">
            🔄
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-lg opacity-40">🔍</span>
        <input 
          type="text" 
          placeholder="ค้นหาชื่อ, อีเมล หรือบทบาท..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[30px] font-bold text-slate-700 shadow-sm outline-none focus:ring-4 focus:ring-blue-500/5 transition-all placeholder:text-slate-300 placeholder:uppercase placeholder:text-[10px]"
        />
      </div>

      {/* Table */}
      <div className="bg-white shadow-sm rounded-[40px] overflow-hidden border border-slate-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">ผู้ใช้</th>
                <th className="px-8 py-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">บทบาท</th>
                <th className="px-8 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest pr-12">จัดการ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={3} className="py-20 text-center font-black text-slate-300 animate-pulse text-xs tracking-widest uppercase">Syncing...</td></tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="text-base font-black text-slate-800 tracking-tight">{user.name || 'Anonymous'}</div>
                      <div className="text-[11px] text-slate-400 font-bold">{user.email}</div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <button onClick={() => handleToggleRole(user.id, user.role)} className={`px-4 py-1.5 text-[9px] font-black rounded-xl border uppercase tracking-widest transition-all ${user.role === 'ADMIN' ? 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-600 hover:text-white' : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-blue-600 hover:text-white'}`}>
                        {user.role} ✎
                      </button>
                    </td>
                    <td className="px-8 py-6 text-right space-x-2 pr-12">
                      <button onClick={() => { setSelectedUser(user); setIsFormModalOpen(true); }} className="opacity-0 group-hover:opacity-100 bg-blue-50 text-blue-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">Edit</button>
                      <button onClick={() => handleDeleteClick(user.id, user.email)} className="opacity-0 group-hover:opacity-100 bg-rose-50 text-rose-500 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={3} className="py-20 text-center font-black text-slate-300 text-xs tracking-widest uppercase">ไม่พบข้อมูลที่ค้นหา 🔎</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDelModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[40px] p-10 max-w-md w-full text-center shadow-2xl transform animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-[28px] bg-rose-50 mb-6 border border-rose-100 text-3xl">🗑️</div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">ยืนยันการลบ?</h3>
            <p className="text-sm text-slate-500 mb-8 leading-relaxed">คุณกำลังจะลบ <span className="font-bold text-rose-600">{userToDelete?.email}</span><br/>การดำเนินการนี้ไม่สามารถย้อนคืนได้</p>
            <div className="flex gap-4">
              <button onClick={() => setIsDelModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-200">ยกเลิก</button>
              <button onClick={handleConfirmDelete} className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-lg shadow-rose-100 hover:bg-rose-600">ยืนยันการลบ</button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <UserFormModal 
  isOpen={isFormModalOpen} 
  userData={selectedUser} 
  onClose={() => setIsFormModalOpen(false)} 
  onRefresh={fetchUsers}
  setSearchQuery={setSearchQuery} // <--- เพิ่มบรรทัดนี้
/>
    </div>
  );
}