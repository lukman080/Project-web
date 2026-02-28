"use client";

import {
  getHomeworks,
  updateHomeworkStatus,
  createHomework
} from "@/actions/homeworkActions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useRef, useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";

// --- Helpers & Constants ---
const daysOfWeek = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

const getPriorityStyles = (priority: string) => {
  switch (priority) {
    case 'high': return "bg-rose-50 text-rose-600 border-rose-100";
    case 'medium': return "bg-amber-50 text-amber-600 border-amber-100";
    default: return "bg-blue-50 text-slate-900 border-blue-50";
  }
};

export default function HomeworkPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchIndex, setSearchIndex] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dashboardView, setDashboardView] = useState<{ title: string, tasks: any[] } | null>(null);

  const refreshList = async () => {
    const data = await getHomeworks();
    setHomeworks(data);
  };

  // --- Check Auth Status ---
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
    if (status === "authenticated") {
      refreshList();
    }
  }, [status, router]);

  const stats = useMemo(() => {
    const pending = homeworks.filter(hw => hw.status !== 'completed');
    const overdue = pending.filter(hw => {
      const days = getDaysLeft(hw.dueDate);
      return days !== null && days < 0;
    });
    return {
      pending,
      overdue,
      pendingCount: pending.length,
      overdueCount: overdue.length
    };
  }, [homeworks]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const timer = setTimeout(() => {
      toast((t) => (
        <div className="flex flex-col gap-2 p-1 text-left">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">💡</span>
            <p className="font-black text-[13px] text-slate-800 uppercase tracking-wide">
              ระดับความสำคัญของงาน
            </p>
          </div>
          <div className="space-y-2.5 ml-1">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)] animate-pulse"></div>
              <span className="text-[12px] font-bold text-slate-600">สำคัญมาก (สีแดง)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"></div>
              <span className="text-[12px] font-bold text-slate-600">สำคัญ (สีเหลือง)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>
              <span className="text-[12px] font-bold text-slate-600">ปกติ (สีฟ้า)</span>
            </div>
          </div>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="mt-2 text-[10px] font-black text-slate-400 hover:text-blue-600 text-right uppercase tracking-tighter transition-colors"
          >
            รับทราบ • คลิกปิด
          </button>
        </div>
      ), {
        duration: 8000,
        position: 'bottom-right',
        style: {
          borderRadius: '28px',
          background: '#ffffff',
          border: '1px solid #f1f5f9',
          padding: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
          minWidth: '240px'
        },
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, [status]);

  const filteredHomeworks = useMemo(() => {
    return homeworks.filter((hw) =>
      hw.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hw.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, homeworks]);

  const navigateToTask = (task: any, index: number) => {
    setSelectedTask(task);
    if (task.dueDate) {
      const taskDate = new Date(task.dueDate);
      setCurrentDate(new Date(taskDate.getFullYear(), taskDate.getMonth(), 1));
    }
    setSearchIndex(index + 1);
  };

  const handleSearchSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim() !== "") {
      const matchedTasks = homeworks.filter(hw =>
        hw.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hw.subject?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (matchedTasks.length > 0) {
        const currentIndex = searchIndex % matchedTasks.length;
        navigateToTask(matchedTasks[currentIndex], currentIndex);
        if (matchedTasks.length > 1) {
          toast.success(`รายการที่ ${currentIndex + 1} จาก ${matchedTasks.length}`, { duration: 800 });
        }
      } else {
        toast.error("ไม่พบงานที่คุณค้นหา");
      }
    }
  };

  const handleNextTask = () => {
    const matchedTasks = homeworks.filter(hw =>
      hw.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hw.subject?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (matchedTasks.length > 1) {
      const nextIndex = searchIndex % matchedTasks.length;
      navigateToTask(matchedTasks[nextIndex], nextIndex);
    }
  };

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d));
    return days;
  }, [currentDate]);

  function getDaysLeft(dueDate: string) {
    if (!dueDate) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(dueDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const toLocalISO = (dateInput: any) => {
    if (!dateInput) return "";
    const d = new Date(dateInput);
    d.setHours(12, 0, 0, 0);
    return d.toISOString().split('T')[0];
  };

  async function handleAdd(formData: FormData) {
    const title = formData.get("title") as string;
    const dueDateRaw = formData.get("dueDate") as string;
    const file = formData.get("file") as File;

    if (!title.trim()) return;
    setIsSubmitting(true);

    if (dueDateRaw) {
      const dateObj = new Date(dueDateRaw);
      dateObj.setHours(12, 0, 0, 0);
      formData.set("dueDate", dateObj.toISOString());
    }

    if (file && file.size > 0) {
      formData.set("fileName", file.name);
    }

    const promise = createHomework(formData);
    toast.promise(promise, {
      loading: 'กำลังบันทึกงาน...',
      success: 'บันทึกสำเร็จแล้ว! ✨',
      error: 'เกิดข้อผิดพลาด ❌'
    });

    try {
      await promise;
      formRef.current?.reset();
      setIsAddModalOpen(false);
      setSelectedDate("");
      await refreshList();
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    await updateHomeworkStatus(id, currentStatus);
    toast.success(currentStatus === 'completed' ? "ย้อนสถานะงานแล้ว" : "ยินดีด้วย! ส่งงานเรียบร้อย ✨");
    refreshList();
  };

  // --- Render Control ---
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // ป้องกัน UI แลบก่อน Redirect
  }

  const user = session?.user as any;

  return (
    <div className="min-h-screen pb-24 bg-[#F8FAFC] text-slate-900 font-sans relative overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-6 pt-16">

        <header className="mb-10 flex justify-between items-end">
          <div className="text-left">
            <h1 className="text-4xl font-black tracking-tight mb-2">
              My <span className="text-blue-600">Tasks</span>
            </h1>
            <p className="text-slate-500 font-medium">ยินดีต้อนรับ <span className="text-slate-800 font-bold">{user?.name}</span> 👋</p>
          </div>
          <button
            onClick={() => {
              setSelectedDate("");
              setIsAddModalOpen(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-2xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-95 flex items-center gap-2"
          >
            ＋ เพิ่มงานใหม่
          </button>
        </header>

        <div className="mb-8 relative group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-xl opacity-40 group-focus-within:opacity-100 transition-opacity">🔍</div>
          <input
            type="text"
            placeholder="ค้นหาแล้วกด Enter เพื่อวนดูงานถัดไป..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setSearchIndex(0); }}
            onKeyDown={handleSearchSubmit}
            className="w-full bg-white border border-slate-100 py-5 pl-14 pr-6 rounded-[24px] shadow-sm outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
          />
        </div>

        {homeworks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <button 
              onClick={() => setDashboardView({ title: "งานที่ยังไม่ได้ส่ง", tasks: stats.pending })}
              className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm flex items-center gap-5 transition-all hover:shadow-md hover:border-blue-200 active:scale-[0.98] group text-left"
            >
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-[22px] flex items-center justify-center text-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">📋</div>
              <div className="flex-1">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-0.5">งานที่ยังไม่ได้ส่ง</p>
                <h3 className="text-3xl font-black text-slate-800">
                  {stats.pendingCount} <span className="text-sm font-bold text-slate-400">รายการ</span>
                </h3>
              </div>
              <div className="text-slate-200 group-hover:text-blue-500 transition-colors">→</div>
            </button>

            {stats.overdueCount > 0 ? (
              <button 
                onClick={() => setDashboardView({ title: "งานที่เลยกำหนดส่งแล้ว", tasks: stats.overdue })}
                className="bg-rose-50 p-6 rounded-[35px] border border-rose-100 shadow-sm flex items-center gap-5 hover:shadow-md active:scale-[0.98] group text-left"
              >
                <div className="w-14 h-14 bg-rose-500 text-white rounded-[22px] flex items-center justify-center text-2xl animate-pulse">⚠️</div>
                <div className="flex-1">
                  <p className="text-rose-400 text-[10px] font-black uppercase tracking-widest mb-0.5">เลยกำหนดส่งแล้ว!</p>
                  <h3 className="text-3xl font-black text-rose-600">
                    {stats.overdueCount} <span className="text-sm font-bold text-rose-400">รายการ</span>
                  </h3>
                </div>
                <div className="text-rose-200 group-hover:text-rose-500 transition-colors">→</div>
              </button>
            ) : (
              stats.pendingCount === 0 && (
                <div className="bg-emerald-50 p-6 rounded-[35px] border border-emerald-100 shadow-sm flex items-center gap-5">
                  <div className="w-14 h-14 bg-emerald-500 text-white rounded-[22px] flex items-center justify-center text-2xl">✨</div>
                  <div className="text-left">
                    <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest mb-0.5">ยอดเยี่ยมมาก!</p>
                    <h3 className="text-xl font-black text-emerald-700">จัดการงานครบหมดแล้ว</h3>
                  </div>
                </div>
              )
            )}
          </div>
        )}

        <div className="space-y-6 animate-in fade-in duration-700">
          <div className="flex justify-between items-center px-2">
            <div className="flex flex-col text-left">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Work Schedule</h3>
              <div className="text-2xl font-black text-slate-800">
                {months[currentDate.getMonth()]} {currentDate.getFullYear() + 543}
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white p-1.5 rounded-[20px] shadow-sm border border-slate-100">
              <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-400 transition-all">←</button>
              <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-xl">วันนี้</button>
              <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-400 transition-all">→</button>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-md p-6 rounded-[40px] shadow-xl shadow-blue-900/5 border border-white">
            <div className="grid grid-cols-7 gap-4 mb-6">
              {daysOfWeek.map((day, idx) => (
                <div key={day} className={`text-center text-[11px] font-black uppercase tracking-wider ${idx === 0 || idx === 6 ? 'text-rose-400' : 'text-slate-300'}`}>{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-4">
              {calendarDays.map((date, idx) => {
                if (!date) return <div key={`empty-${idx}`} className="h-32 md:h-40 opacity-0"></div>;

                const dateStr = toLocalISO(date);
                const tasksOnDay = filteredHomeworks.filter(hw => toLocalISO(hw.dueDate) === dateStr);
                const isToday = toLocalISO(new Date()) === dateStr;
                const hasTasks = tasksOnDay.length > 0;

                return (
                  <div
                    key={dateStr}
                    onClick={() => {
                      setSelectedDate(dateStr);
                      setIsAddModalOpen(true);
                    }}
                    className={`h-32 md:h-40 rounded-[28px] p-3 transition-all border-2 flex flex-col cursor-pointer relative group ${isToday
                      ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200 ring-4 ring-blue-50'
                      : hasTasks
                        ? 'bg-white border-slate-50 shadow-sm hover:border-blue-200'
                        : 'bg-slate-50/50 border-transparent hover:bg-white hover:border-slate-100'
                      }`}
                  >
                    <span className={`text-sm font-black mb-2 ${isToday ? 'text-white' : hasTasks ? 'text-slate-800' : 'text-slate-300'}`}>
                      {date.getDate()}
                    </span>

                    <div className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar">
                      {tasksOnDay.map((t: any) => {
                        const daysLeft = getDaysLeft(t.dueDate);
                        return (
                          <div
                            key={t.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTask(t);
                            }}
                            className={`text-[9.5px] font-bold p-2 rounded-xl truncate cursor-pointer transition-all active:scale-95 shadow-sm flex flex-col gap-0.5 text-left ${isToday
                              ? 'bg-white/20 text-white backdrop-blur-md border border-white/20'
                              : t.status === 'completed'
                                ? 'bg-slate-100 text-slate-400 line-through opacity-70'
                                : getPriorityStyles(t.priority)
                              }`}
                          >
                            <span className="truncate">{t.status === 'completed' ? '✓' : '•'} {t.title}</span>
                            {t.status !== 'completed' && daysLeft !== null && (
                              <span className={`text-[7.5px] px-1 py-0.5 rounded-md w-fit font-black ${isToday ? 'bg-white/30' : (t.priority === 'high' ? 'bg-rose-500 text-white' : t.priority === 'medium' ? 'bg-amber-500 text-white' : 'bg-blue-200 text-blue-700')}`}>
                                {daysLeft < 0 ? 'เลยกำหนด' : daysLeft === 0 ? 'ส่งวันนี้!' : `อีก ${daysLeft} วัน`}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {dashboardView && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white w-full max-w-lg rounded-[35px] shadow-2xl overflow-hidden relative animate-in zoom-in-95">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                <h2 className="text-xl font-black text-slate-800">{dashboardView.title}</h2>
                <button onClick={() => setDashboardView(null)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
                {dashboardView.tasks.map((t) => (
                  <div 
                    key={t.id} 
                    onClick={() => { setSelectedTask(t); setDashboardView(null); }}
                    className="flex items-center justify-between p-5 bg-slate-50 rounded-[24px] hover:bg-blue-50 transition-all cursor-pointer group"
                  >
                    <div className="text-left">
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-tighter mb-0.5">{t.subject || 'ทั่วไป'}</p>
                      <h4 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{t.title}</h4>
                      <p className="text-[11px] text-slate-400 font-bold">กำหนดส่ง: {new Date(t.dueDate).toLocaleDateString('th-TH')}</p>
                    </div>
                    <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black ${getPriorityStyles(t.priority)}`}>
                      {t.priority === 'high' ? 'ด่วน' : t.priority === 'medium' ? 'สำคัญ' : 'ปกติ'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {isAddModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div key={selectedDate} className="bg-white w-full max-w-2xl rounded-[35px] shadow-2xl p-10 relative animate-in zoom-in-95 duration-300">
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-600 text-2xl">✕</button>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">+</div>
                <h2 className="text-2xl font-black text-slate-800">เพิ่มรายการงานใหม่</h2>
              </div>
              <form ref={formRef} action={handleAdd} className="space-y-6 text-left">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase mb-2 block ml-1">วิชา</label>
                    <input name="subject" placeholder="เช่น ฟิสิกส์, การตลาด" className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 font-semibold outline-none focus:border-blue-500 transition-all text-slate-800" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase mb-2 block ml-1">ความสำคัญ</label>
                    <select name="priority" className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 font-bold text-slate-600 outline-none focus:border-blue-500">
                      <option value="low">ปกติ (สีฟ้า)</option>
                      <option value="medium">สำคัญ (สีเหลือง)</option>
                      <option value="high">สำคัญมาก (สีแดง)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase mb-2 block ml-1">หัวข้อเรื่อง</label>
                    <input name="title" placeholder="ต้องทำอะไรบ้าง?" className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 font-bold outline-none focus:border-blue-500 text-slate-800" required />
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase mb-2 block ml-1">ประเภท</label>
                    <select name="type" className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 font-semibold text-slate-500 outline-none focus:border-blue-500">
                      <option value="การบ้าน">การบ้าน</option>
                      <option value="รายงาน">รายงาน</option>
                      <option value="สอบ/ควิซ">สอบ/ควิซ</option>
                      <option value="โปรเจค">โปรเจค</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase mb-2 block ml-1">รายละเอียดเพิ่มเติม</label>
                  <textarea name="description" placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..." className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 min-h-[100px] outline-none focus:border-blue-500 resize-none text-slate-700" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase mb-2 block ml-1">กำหนดส่ง</label>
                    <input name="dueDate" type="date" defaultValue={selectedDate} className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 font-bold outline-none focus:border-blue-500 text-slate-800" required />
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full bg-[#0F172A] text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all shadow-xl active:scale-[0.98]">
                  {isSubmitting ? 'กำลังบันทึก...' : 'สร้างรายการงาน'}
                </button>
              </form>
            </div>
          </div>
        )}

        {selectedTask && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
            <div className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden relative animate-in zoom-in-95">
              <div className={`h-28 flex items-end p-8 ${selectedTask.status === 'completed'
                ? 'bg-emerald-500'
                : selectedTask.priority === 'high' ? 'bg-rose-500' : selectedTask.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-600'
                }`}>
                <button onClick={() => setSelectedTask(null)} className="absolute top-6 right-6 w-10 h-10 bg-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/40 transition-all">✕</button>
                <div className="flex gap-2">
                  <span className="bg-white text-slate-800 px-3 py-1.5 rounded-xl text-[11px] font-black shadow-sm">📚 {selectedTask.subject || 'ทั่วไป'}</span>
                  <span className="bg-white/20 text-white px-3 py-1.5 rounded-xl text-[11px] font-black backdrop-blur-md border border-white/10">{selectedTask.type || 'การบ้าน'}</span>
                </div>
              </div>

              <div className="p-10 -mt-6 bg-white rounded-t-[40px] relative text-left">
                <div className="mb-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">หัวข้อเรื่อง</p>
                  <h2 className="text-3xl font-black text-slate-900 leading-tight">{selectedTask.title}</h2>
                </div>

                {selectedTask.description && (
                  <div className="mb-6 bg-slate-50 p-5 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">รายละเอียดเพิ่มเติม</p>
                    <p className="text-slate-600 text-sm font-medium whitespace-pre-wrap">{selectedTask.description}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">กำหนดส่ง</p>
                    <p className="text-[15px] font-black text-slate-700">
                      {selectedTask.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString('th-TH') : '-'}
                    </p>
                  </div>
                  <div className={`p-5 rounded-3xl border shadow-sm ${selectedTask.status === 'completed' ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'}`}>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">สถานะเวลา</p>
                    <p className={`text-[15px] font-black ${selectedTask.status === 'completed' ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {selectedTask.status === 'completed' ? 'เสร็จเรียบร้อย ✨' : (getDaysLeft(selectedTask.dueDate)! < 0 ? 'เลยกำหนดส่ง' : `เหลืออีก ${getDaysLeft(selectedTask.dueDate)} วัน`)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => { handleToggleStatus(selectedTask.id, selectedTask.status); setSelectedTask(null); }}
                    className={`w-full py-5 rounded-2xl font-black text-sm transition-all shadow-xl active:scale-95 ${selectedTask.status === 'completed' ? 'bg-slate-100 text-slate-400' : 'bg-emerald-500 text-white hover:bg-emerald-600'}`}
                  >
                    {selectedTask.status === 'completed' ? 'ย้อนสถานะงาน' : 'ยืนยันการส่งงาน ✨'}
                  </button>

                  {searchTerm.trim() !== "" && (
                    <button onClick={handleNextTask} className="w-full py-4 rounded-2xl font-bold text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all border border-blue-100">
                      ดูงานถัดไป →
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="absolute inset-0 -z-10" onClick={() => setSelectedTask(null)}></div>
          </div>
        )}
      </div>
    </div>
  );
}