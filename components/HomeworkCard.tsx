"use client"
import { deleteHomework, updateHomeworkStatus } from "@/actions/homeworkActions";

interface HomeworkProps {
  data: {
    id: string;
    title: string;
    dueDate: string;
    status: string;
    description?: string | null;
  };
}

export default function HomeworkCard({ data }: HomeworkProps) {
  const isCompleted = data.status === 'completed';

  return (
    <div className={`p-6 bg-white border rounded-xl shadow-sm transition-all hover:shadow-md ${isCompleted ? 'border-green-200 bg-green-50/30' : 'border-gray-200'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className={`text-lg font-bold ${isCompleted ? 'line-through text-gray-400' : 'text-gray-900'}`}>
            {data.title}
          </h3>
          <p className="text-sm text-gray-500 mt-1">📅 ส่งภายใน: {data.dueDate}</p>
        </div>
        <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${isCompleted ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
          {isCompleted ? 'Done' : 'Pending'}
        </span>
      </div>

      {data.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{data.description}</p>
      )}

      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
        <button 
          onClick={async () => await updateHomeworkStatus(data.id, data.status)}
          className={`flex-1 text-xs py-2 rounded-lg font-semibold transition ${isCompleted ? 'bg-gray-100 text-gray-600' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
        >
          {isCompleted ? 'ทำใหม่' : 'ทำเสร็จแล้ว'}
        </button>
        
        <button 
          onClick={async () => {
            if(confirm("ยืนยันการลบการบ้านนี้?")) await deleteHomework(data.id)
          }}
          className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}