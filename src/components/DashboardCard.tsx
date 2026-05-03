import { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: 'emerald' | 'amber' | 'rose' | 'blue';
  description?: string;
}

export function DashboardCard({ title, value, icon: Icon, color, description }: DashboardCardProps) {
  const colorClasses = {
    emerald: 'bg-[#ECF1E9] text-[#5A634E]',
    amber: 'bg-[#FFF9E5] text-[#B18A00]',
    rose: 'bg-[#FFF0F0] text-[#C53030]',
    blue: 'bg-[#F0F4FF] text-[#3182CE]',
  };

  return (
    <div className="bg-white p-5 rounded-[32px] border border-natural-border shadow-sm flex items-center gap-5">
      <div className={`p-4 rounded-2xl ${colorClasses[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] text-natural-sub font-bold uppercase tracking-widest">{title}</p>
        <p className="text-3xl font-serif font-bold text-natural-text mt-0.5">{value}</p>
        {description && <p className="text-[10px] text-natural-sub mt-1">{description}</p>}
      </div>
    </div>
  );
}
