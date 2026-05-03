import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, Timestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Student } from '../types';
import { StudentCard } from '../components/StudentCard';
import { Plus, Search, X, UserPlus } from 'lucide-react';

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  // New student form state
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newStudentId, setNewStudentId] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const q = query(collection(db, 'students'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newClass || !newStudentId) return;

    try {
      await addDoc(collection(db, 'students'), {
        name: newName,
        class: newClass,
        age: Number(newAge),
        studentId: newStudentId,
        createdAt: Timestamp.now(),
      });
      setShowAdd(false);
      setNewName('');
      setNewClass('');
      setNewAge('');
      setNewStudentId('');
      fetchStudents();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    console.log('Attempting to delete student:', id);
    if (window.confirm('Are you sure you want to delete this student record? This action cannot be undone.')) {
      try {
        setLoading(true);
        await deleteDoc(doc(db, 'students', id));
        console.log('Student deleted successfully');
        await fetchStudents();
      } catch (err: any) {
        console.error('Error deleting student:', err);
        const message = err.code === 'permission-denied' 
          ? "Access denied. You don't have permission to delete students."
          : (err.message || 'Unknown error occurred');
        alert(`Failed to delete student: ${message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.studentId.toLowerCase().includes(search.toLowerCase()) ||
    s.class.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold text-natural-text">Students</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-natural-accent text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-transform"
        >
          {showAdd ? <X size={20} /> : <Plus size={20} />}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddStudent} className="bg-white p-6 rounded-[32px] border border-natural-border shadow-md space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="font-serif font-bold text-natural-accent flex items-center gap-2 mb-2">
            <UserPlus size={20} /> Add New Student
          </h3>
          <div className="space-y-3">
            <input 
              type="text" 
              placeholder="Full Name" 
              value={newName} 
              onChange={e => setNewName(e.target.value)}
              className="w-full p-4 bg-natural-muted border border-transparent rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none font-medium placeholder:text-natural-sub"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <input 
                type="text" 
                placeholder="Grade" 
                value={newClass} 
                onChange={e => setNewClass(e.target.value)}
                className="w-full p-4 bg-natural-muted border border-transparent rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none font-medium placeholder:text-natural-sub"
                required
              />
              <input 
                type="number" 
                placeholder="Age" 
                value={newAge} 
                onChange={e => setNewAge(e.target.value)}
                className="w-full p-4 bg-natural-muted border border-transparent rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none font-medium placeholder:text-natural-sub"
                required
              />
            </div>
            <input 
              type="text" 
              placeholder="Student ID (e.g. S-101)" 
              value={newStudentId} 
              onChange={e => setNewStudentId(e.target.value)}
              className="w-full p-4 bg-natural-muted border border-transparent rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none font-medium placeholder:text-natural-sub"
              required
            />
          </div>
          <button type="submit" className="w-full bg-natural-accent text-white font-bold py-4 rounded-2xl mt-4 active:scale-95 transition-transform shadow-lg">
            Save Student Record
          </button>
        </form>
      )}

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-natural-sub" size={18} />
        <input 
          type="text" 
          placeholder="Search name, ID or class..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border border-natural-border rounded-[28px] shadow-sm outline-none focus:ring-2 focus:ring-natural-accent font-medium placeholder:text-natural-sub"
        />
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-accent"></div>
          </div>
        ) : filteredStudents.length > 0 ? (
          filteredStudents.map(student => (
            <StudentCard key={student.id || 'new'} student={student} onDelete={handleDelete} />
          ))
        ) : (
          <div className="text-center py-16 bg-white rounded-[32px] border border-dashed border-natural-border">
            <p className="text-natural-sub font-medium">No students found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
