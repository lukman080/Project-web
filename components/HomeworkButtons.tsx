"use client"
import { deleteHomework, updateHomeworkStatus } from "@/actions/homeworkActions";

export default function HomeworkButtons({ id, status }: { id: string, status: string }) {
  return (
    <div className="flex gap-2">
      <button 
        onClick={async () => await updateHomeworkStatus(id, status)}
        className={`text-xs px-3 py-1 rounded text-white ${status === 'completed' ? 'bg-orange-400' : 'bg-green-500'} hover:opacity-80`}
      >
        {status === 'completed' ? 'ทำใหม่' : 'เสร็จแล้ว'}
      </button>
      
      <button 
        onClick={async () => {
          if(confirm("ยืนยันการลบ?")) await deleteHomework(id)
        }}
        className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
      >
        ลบ
      </button>
    </div>
  );
}