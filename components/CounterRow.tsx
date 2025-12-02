import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { Category } from '../types';

interface CounterRowProps {
  category: Category;
  count: number;
  label?: string;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onChange: (id: string, value: number) => void;
}

export const CounterRow: React.FC<CounterRowProps> = ({
  category,
  count,
  label,
  onIncrement,
  onDecrement,
  onChange,
}) => {
  const displayLabel = label || category.label;
  const isGuest = category.isGuest;

  return (
    <div className="flex items-center justify-between py-3 px-4 hover:bg-slate-800/50 transition-colors">
      <div className="flex flex-col">
        <span className={`text-sm font-medium ${isGuest ? 'text-yellow-400' : 'text-slate-200'}`}>
          {displayLabel}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
          {isGuest ? 'Visitante' : 'Membro'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => onDecrement(category.id)}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-700 text-slate-400 hover:border-azul-500 hover:text-azul-300 hover:bg-azul-500/10 active:bg-azul-500/20 transition-all touch-manipulation"
          aria-label="Diminuir"
        >
          <Minus size={16} />
        </button>

        <div className="relative w-12 text-center">
          <input
            type="number"
            min="0"
            value={count.toString()}
            onChange={(e) => {
              const val = parseInt(e.target.value) || 0;
              onChange(category.id, val);
            }}
            onFocus={(e) => e.target.select()}
            className="w-full text-center text-lg font-bold text-slate-100 bg-transparent focus:outline-none focus:text-azul-300 p-0"
          />
        </div>

        <button
          onClick={() => onIncrement(category.id)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-700/50 text-slate-200 hover:bg-azul-600 hover:text-white shadow-sm active:scale-95 transition-all touch-manipulation"
          aria-label="Aumentar"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
};