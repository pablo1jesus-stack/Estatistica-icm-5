import React from 'react';
import { Users, UserCheck, UserPlus } from 'lucide-react';
import { CATEGORIES } from '../constants';
import { AttendanceCounts } from '../types';

interface ReportProps {
  counts: AttendanceCounts;
}

export const Report: React.FC<ReportProps> = ({ counts }) => {
  const categories = CATEGORIES;

  const totalMembers = categories
    .filter(c => !c.isGuest)
    .reduce((acc, curr) => acc + (counts[curr.id] || 0), 0);

  const totalGuests = categories
    .filter(c => c.isGuest)
    .reduce((acc, curr) => acc + (counts[curr.id] || 0), 0);
  
  const grandTotal = totalMembers + totalGuests;

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {/* KPI Cards */}
      <div className="bg-slate-900/60 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-slate-800 flex flex-col items-center justify-center">
        <div className="flex items-center gap-1.5 mb-1 text-slate-400">
          <UserCheck size={14} />
          <span className="text-[10px] uppercase font-bold tracking-wider">Membros</span>
        </div>
        <span className="text-2xl font-bold text-slate-100">{totalMembers}</span>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-8 h-8 bg-yellow-400/10 rounded-bl-xl"></div>
        <div className="flex items-center gap-1.5 mb-1 text-yellow-400">
          <UserPlus size={14} />
          <span className="text-[10px] uppercase font-bold tracking-wider">Visitantes</span>
        </div>
        <span className="text-2xl font-bold text-yellow-400">{totalGuests}</span>
      </div>

      <div className="bg-gradient-to-br from-azul-700 to-azul-900 p-3 rounded-xl shadow-lg border border-azul-950/50 flex flex-col items-center justify-center text-white">
        <div className="flex items-center gap-1.5 mb-1 text-azul-200">
          <Users size={14} />
          <span className="text-[10px] uppercase font-bold tracking-wider">Total</span>
        </div>
        <span className="text-2xl font-bold">{grandTotal}</span>
      </div>
    </div>
  );
};