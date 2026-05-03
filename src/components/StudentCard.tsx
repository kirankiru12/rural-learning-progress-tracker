import React from 'react';
import { Trash2, Edit2 } from 'lucide-react';
import { Student } from '../types';

interface StudentCardProps {
  student: Student;
  onEdit?: (student: Student) => void;
  onDelete?: (id: string) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onEdit, onDelete }) => {
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="bg-white p-4 rounded-[28px] border border-natural-border shadow-sm flex items-center justify-between group hover:border-natural-accent transition-all">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-natural-muted flex items-center justify-center font-bold text-natural-accent text-sm">
          {getInitials(student.name)}
        </div>
        <div>
          <h3 className="font-serif font-bold text-natural-text">{student.name}</h3>
          <div className="flex flex-wrap gap-2 text-[10px] text-natural-sub mt-1 uppercase font-bold tracking-wider">
            <span className="bg-natural-bg px-2 py-0.5 rounded-full border border-natural-border">Grade {student.class}</span>
            <span className="bg-natural-bg px-2 py-0.5 rounded-full border border-natural-border">{student.age} Years</span>
            <span className="bg-[#ECF1E9] text-[#5A634E] px-2 py-0.5 rounded-full border border-transparent">{student.studentId}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-1">
        {onEdit && (
          <button 
            onClick={() => onEdit(student)}
            className="p-2 text-natural-sub hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
          >
            <Edit2 size={16} />
          </button>
        )}
        {onDelete && (
          <button 
            onClick={() => student.id && onDelete(student.id)}
            className="p-2 text-natural-sub hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
            title="Delete Student"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
};
