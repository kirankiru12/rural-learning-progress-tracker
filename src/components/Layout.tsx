import { Outlet, useNavigate } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { LogOut } from 'lucide-react';

export function Layout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="flex flex-col min-h-screen bg-natural-bg text-natural-text pb-20 font-sans">
      <header className="bg-white border-b border-natural-border sticky top-0 z-10 px-6 py-6 flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-xl font-serif font-bold text-natural-accent">Rural Learning Tracker</h1>
          <p className="text-[10px] text-natural-sub uppercase tracking-widest font-bold">Community Education Initiative</p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="hidden sm:flex bg-natural-muted px-4 py-2 rounded-2xl items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-natural-accent">Active: {user?.displayName || 'Admin'}</span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-natural-sub hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>
      <main className="flex-1 w-full max-w-lg mx-auto p-4 md:p-6">
        <Outlet />
      </main>
      <Navbar />
    </div>
  );
}
