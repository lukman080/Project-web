"use client";
import { useState, useEffect } from "react";

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  userData?: any; // ถ้ามีข้อมูลส่งมา = โหมดแก้ไข, ถ้าไม่มี = โหมดเพิ่ม
}

export default function UserModal({ isOpen, onClose, onSave, userData }: UserModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "USER",
    password: ""
  });

  // อัปเดตข้อมูลเมื่อมีการกดแก้ไข (userData เปลี่ยน)
  useEffect(() => {
    if (userData) {
      setFormData({ ...userData, password: "" }); // ไม่โชว์รหัสผ่านเก่า
    } else {
      setFormData({ name: "", email: "", role: "USER", password: "" });
    }
  }, [userData, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl transform transition-all">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {userData ? "🛡️ แก้ไขผู้ใช้งาน" : "➕ เพิ่มผู้ใช้งานใหม่"}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล</label>
            <input
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
            <input
              type="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {!userData && ( // โชว์รหัสผ่านเฉพาะตอนเพิ่มผู้ใช้ใหม่
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน</label>
              <input
                type="password"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">บทบาท (Role)</label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="USER">USER (ผู้ใช้ทั่วไป)</option>
              <option value="ADMIN">ADMIN (ผู้ดูแลระบบ)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            ยกเลิก
          </button>
          <button
            onClick={() => onSave(formData)}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-200 transition-all"
          >
            {userData ? "บันทึกการแก้ไข" : "สร้างผู้ใช้งาน"}
          </button>
        </div>
      </div>
    </div>
  );
}