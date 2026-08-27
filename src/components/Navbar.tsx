import React from 'react';
import { Heart, Plus, Settings, RefreshCw, Calendar, UserCheck } from 'lucide-react';
import { CoupleSettings } from '../types';

interface NavbarProps {
  settings: CoupleSettings;
  activePerson: 'person1' | 'person2';
  onToggleActivePerson: () => void;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onOpenAddModal: () => void;
  onOpenSettingsModal: () => void;
  availableMonths?: string[];
  isSyncing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  activePerson,
  onToggleActivePerson,
  selectedMonth,
  onMonthChange,
  onOpenAddModal,
  onOpenSettingsModal,
  availableMonths = [],
  isSyncing = false
}) => {
  const activeName = activePerson === 'person1' ? settings.person1Name : settings.person2Name;

  // Generate month selector options
  const monthOptionsMap = new Map<string, string>();
  monthOptionsMap.set('ALL', 'Todos los meses (Histórico completo)');

  // 1. Add months present in dataset
  if (availableMonths.length > 0) {
    availableMonths.forEach(m => {
      const [y, mm] = m.split('-');
      const d = new Date(parseInt(y, 10), parseInt(mm, 10) - 1, 1);
      const label = !isNaN(d.getTime())
        ? d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
        : m;
      monthOptionsMap.set(m, label.charAt(0).toUpperCase() + label.slice(1));
    });
  }

  // 2. Add recent 12 calendar months
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const value = `${yyyy}-${mm}`;
    if (!monthOptionsMap.has(value)) {
      const label = d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      monthOptionsMap.set(value, label.charAt(0).toUpperCase() + label.slice(1));
    }
  }

  const monthOptions = Array.from(monthOptionsMap.entries()).map(([value, label]) => ({ value, label }));

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & App Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">Control de Gastos Compartidos</h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                  EN VIVO
                </span>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold hidden sm:block">Balance Consolidado Pareja</p>
            </div>
          </div>

          {/* Month Selector & Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Month Dropdown */}
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <select
                value={selectedMonth}
                onChange={(e) => onMonthChange(e.target.value)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs sm:text-sm rounded-lg pl-9 pr-3 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors cursor-pointer"
              >
                {monthOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Active User Switcher */}
            <button
              onClick={onToggleActivePerson}
              title="Haz clic para cambiar entre quién está registrando el gasto"
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 transition-all cursor-pointer font-medium"
            >
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span className="hidden md:inline text-slate-500 text-[10px] font-bold uppercase tracking-wider">Registrando:</span>
              <span className="font-bold text-indigo-700">{activeName}</span>
            </button>

            {/* Add Expense Button */}
            <button
              onClick={onOpenAddModal}
              className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-3 sm:px-4 py-2 rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo Gasto</span>
              <span className="sm:hidden">Gasto</span>
            </button>

            {/* Settings Button */}
            <button
              onClick={onOpenSettingsModal}
              title="Configuración de pareja"
              className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
