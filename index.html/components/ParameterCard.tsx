
import React from 'react';
import { Ruler, Maximize, Layout, MapPin } from 'lucide-react';

interface ParameterCardProps {
  icon: React.ElementType;
  title: string;
  value: string;
  description: string;
  colorClass: string;
}

export const ParameterCard: React.FC<ParameterCardProps> = ({ icon: Icon, title, value, description, colorClass }) => {
  return (
    <div className="glass-card p-5 rounded-2xl flex items-start gap-4 transition-all duration-300 hover:scale-[1.02] group">
      <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10 border border-current border-opacity-20 group-hover:bg-opacity-20 transition-all`}>
        <Icon className={`w-5 h-5 ${colorClass.replace('bg-', 'text-')}`} />
      </div>
      <div className="flex-1">
        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{title}</h4>
        <p className="text-lg font-black text-white group-hover:text-cyan-400 transition-colors">{value}</p>
        <p className="text-slate-500 text-[11px] mt-2 leading-relaxed line-clamp-2">{description}</p>
      </div>
    </div>
  );
};
