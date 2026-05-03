import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, Timestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Student } from '../types';
import { ActivityForm } from '../components/ActivityForm';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export default function AddActivity() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchStudents() {
      try {
        const snap = await getDocs(query(collection(db, 'students'), orderBy('name', 'asc')));
        setStudents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStudents();
  }, []);

  const handleSubmit = async (data: any) => {
    try {
      await addDoc(collection(db, 'activities'), {
        ...data,
        createdAt: Timestamp.now(),
        date: Timestamp.fromDate(data.date),
      });
      setSubmitted(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="flex justify-center p-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-accent"></div>
    </div>
  );

  if (submitted) return (
    <div className="flex flex-col items-center justify-center h-80 text-center space-y-6 animate-in zoom-in duration-500">
      <div className="w-24 h-24 bg-[#ECF1E9] text-[#5A634E] rounded-full flex items-center justify-center shadow-inner">
        <CheckCircle2 size={56} />
      </div>
      <div>
        <h2 className="text-3xl font-serif font-bold text-natural-text tracking-tight">Record Saved</h2>
        <p className="text-natural-sub font-medium mt-2">Returning to your dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-serif font-bold text-natural-text">Track Learning</h2>
        <p className="text-sm text-natural-sub font-medium mt-1">Log daily lesson progress and attendance.</p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-[38px] shadow-sm border border-natural-border">
        {students.length > 0 ? (
          <ActivityForm students={students} onSubmit={handleSubmit} />
        ) : (
          <div className="text-center py-12 space-y-6">
            <p className="text-natural-sub font-medium">No students registered yet in the system.</p>
            <button 
              onClick={() => navigate('/students')}
              className="bg-natural-accent text-white px-8 py-3 rounded-2xl font-bold active:scale-95 transition-transform"
            >
              Register First Student
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
