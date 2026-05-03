import { NavLink } from 'react-router-dom';
import { Home, Users, PlusCircle, BarChart2 } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-natural-border px-8 py-2 flex justify-between items-center z-50 h-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <NavLink 
        to="/" 
        className={({ isActive }) => 
          `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-natural-accent' : 'text-natural-sub hover:text-natural-accent'}`
        }
      >
        <div className="p-2 rounded-xl transition-colors group-active:bg-natural-muted">
          <Home size={24} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest">Home</span>
      </NavLink>

      <NavLink 
        to="/students" 
        className={({ isActive }) => 
          `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-natural-accent' : 'text-natural-sub hover:text-natural-accent'}`
        }
      >
        <div className="p-2 rounded-xl transition-colors">
          <Users size={24} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest">Students</span>
      </NavLink>

      <NavLink 
        to="/add-activity" 
        className={({ isActive }) => 
          `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-natural-accent' : 'text-natural-sub hover:text-natural-accent'}`
        }
      >
        <div className="p-2 rounded-xl transition-colors">
          <PlusCircle size={24} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest">Activity</span>
      </NavLink>

      <NavLink 
        to="/reports" 
        className={({ isActive }) => 
          `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-natural-accent' : 'text-natural-sub hover:text-natural-accent'}`
        }
      >
        <div className="p-2 rounded-xl transition-colors">
          <BarChart2 size={24} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest">Reports</span>
      </NavLink>
    </nav>
  );
}
