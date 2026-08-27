import React, { useState } from 'react';
import { Search, Filter, Edit2, Trash2, Tag, Calendar, User, ShoppingCart, Info } from 'lucide-react';
import { Expense, CoupleSettings, FilterState } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/defaultCategories';
import { formatCurrency } from '../utils/expenseUtils';

interface ExpenseListProps {
  expenses: Expense[];
  settings: CoupleSettings;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  settings,
  onEditExpense,
  onDeleteExpense
}) => {
  const [filters, setFilters] = useState<FilterState>({
    selectedMonth: '',
    category: 'all',
    subcategory: 'all',
    paidBy: 'all',
    searchQuery: ''
  });

  const sym = settings.currencySymbol;

  // Filter logic
  const filteredExpenses = expenses.filter((exp) => {
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      const matchDesc = exp.description.toLowerCase().includes(q);
      const matchCat = exp.category.toLowerCase().includes(q);
      const matchSub = exp.subcategory.toLowerCase().includes(q);
      const matchNotes = (exp.notes || '').toLowerCase().includes(q);
      if (!matchDesc && !matchCat && !matchSub && !matchNotes) return false;
    }

    if (filters.category !== 'all' && exp.category !== filters.category) return false;
    if (filters.subcategory !== 'all' && exp.subcategory !== filters.subcategory) return false;
    if (filters.paidBy !== 'all' && exp.paidBy !== filters.paidBy) return false;

    return true;
  });

  // Group expenses by Date YYYY-MM-DD
  const groupedByDate: { [date: string]: Expense[] } = {};
  filteredExpenses.forEach((exp) => {
    const d = exp.date || 'Sin Fecha';
    if (!groupedByDate[d]) groupedByDate[d] = [];
    groupedByDate[d].push(exp);
  });

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const getCategoryColor = (catName: string) => {
    const c = DEFAULT_CATEGORIES.find(cat => cat.name === catName);
    return c ? c.color : '#6B7280';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-indigo-600" />
            <span>Historial de Gastos Registrados</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Total en vista: {filteredExpenses.length} gastos</p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Search Input */}
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar gasto..."
              value={filters.searchQuery}
              onChange={(e) => setFilters(f => ({ ...f, searchQuery: e.target.value }))}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>

          {/* Category Filter */}
          <select
            value={filters.category}
            onChange={(e) => setFilters(f => ({ ...f, category: e.target.value, subcategory: 'all' }))}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Todas las Categorías</option>
            {DEFAULT_CATEGORIES.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          {/* Paid By Filter */}
          <select
            value={filters.paidBy}
            onChange={(e) => setFilters(f => ({ ...f, paidBy: e.target.value as any }))}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Todos los Pagadores</option>
            <option value="person1">Pagó {settings.person1Name}</option>
            <option value="person2">Pagó {settings.person2Name}</option>
          </select>

        </div>
      </div>

      {/* Expense Items List Grouped by Date */}
      {sortedDates.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Info className="w-8 h-8 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-semibold text-slate-600">No se encontraron gastos con los filtros aplicados.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((dateStr) => {
            const dateExpenses = groupedByDate[dateStr];
            const dateObj = new Date(`${dateStr}T12:00:00`);
            const formattedDate = dateObj.toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            });

            const dayTotal = dateExpenses.reduce((acc, curr) => acc + curr.amount, 0);

            return (
              <div key={dateStr} className="space-y-2">
                
                {/* Date Group Header */}
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1 uppercase tracking-wider">
                  <span className="flex items-center space-x-1.5 text-indigo-700">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formattedDate}</span>
                  </span>
                  <span className="text-slate-800">Día: {formatCurrency(dayTotal, sym)}</span>
                </div>

                {/* Items in Day */}
                <div className="space-y-2">
                  {dateExpenses.map((exp) => {
                    const catColor = getCategoryColor(exp.category);
                    const paidByName = exp.paidBy === 'person1' ? settings.person1Name : settings.person2Name;

                    let splitBadge = '🤝 Gasto compartido';
                    let badgeBg = 'bg-indigo-50 text-indigo-700 border-indigo-200';

                    if (exp.category === 'Abono / Transferencia') {
                      splitBadge = '💸 Abono a Deuda';
                      badgeBg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                    } else if (exp.splitType === 'shared_50_50') {
                      splitBadge = '🤝 Gasto compartido';
                      badgeBg = 'bg-indigo-50 text-indigo-700 border-indigo-200';
                    } else if (exp.paidBy === 'person1' && exp.splitType === 'paid_by_person1') {
                      splitBadge = `👤 Personal (${settings.person1Name})`;
                      badgeBg = 'bg-slate-100 text-slate-700 border-slate-200';
                    } else if (exp.paidBy === 'person2' && exp.splitType === 'paid_by_person2') {
                      splitBadge = `👤 Personal (${settings.person2Name})`;
                      badgeBg = 'bg-slate-100 text-slate-700 border-slate-200';
                    } else if (exp.paidBy === 'person1' && exp.splitType === 'paid_by_person2') {
                      splitBadge = `🔄 Reembolso 100% (${settings.person2Name})`;
                      badgeBg = 'bg-amber-50 text-amber-800 border-amber-200';
                    } else if (exp.paidBy === 'person2' && exp.splitType === 'paid_by_person1') {
                      splitBadge = `🔄 Reembolso 100% (${settings.person1Name})`;
                      badgeBg = 'bg-amber-50 text-amber-800 border-amber-200';
                    } else if (exp.splitType === 'custom_ratio') {
                      splitBadge = `⚖️ Proporcional (${exp.customRatioPerson1}% / ${exp.customRatioPerson2}%)`;
                      badgeBg = 'bg-indigo-50 text-indigo-700 border-indigo-200';
                    }

                    return (
                      <div
                        key={exp.id}
                        className="bg-slate-50 border border-slate-200 hover:border-slate-300 p-3.5 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                      >
                        {/* Left: Category Icon & Details */}
                        <div className="flex items-start space-x-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 shadow-xs"
                            style={{ backgroundColor: `${catColor}15`, border: `1px solid ${catColor}40`, color: catColor }}
                          >
                            <Tag className="w-5 h-5" />
                          </div>

                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-bold text-slate-900 text-sm">{exp.description}</h4>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                              <span className="font-bold text-slate-800">{exp.category}</span>
                              <span>•</span>
                              <span className="text-slate-600 font-medium">{exp.subcategory}</span>
                              {exp.notes && (
                                <>
                                  <span>•</span>
                                  <span className="italic text-slate-400 truncate max-w-xs">"{exp.notes}"</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Amount, Badges & Actions */}
                        <div className="flex items-center justify-between sm:justify-end space-x-3 border-t sm:border-t-0 border-slate-200 pt-2 sm:pt-0">
                          
                          {/* Badges */}
                          <div className="flex flex-col items-end text-xs">
                            <span className="text-base font-black text-slate-900">
                              {formatCurrency(exp.amount, sym)}
                            </span>
                            <div className="flex items-center space-x-1 mt-0.5">
                              <span className={`px-1.5 py-0.5 text-[10px] rounded font-bold ${
                                exp.paidBy === 'person1' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                              }`}>
                                Pagó {paidByName}
                              </span>
                              <span className={`px-1.5 py-0.5 text-[10px] rounded border font-semibold ${badgeBg}`}>
                                {splitBadge}
                              </span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center space-x-1 pl-2">
                            <button
                              onClick={() => onEditExpense(exp)}
                              title="Editar gasto"
                              className="p-1.5 text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-100 rounded-md border border-slate-200 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`¿Eliminar gasto "${exp.description}" de ${formatCurrency(exp.amount, sym)}?`)) {
                                  onDeleteExpense(exp.id);
                                }
                              }}
                              title="Eliminar gasto"
                              className="p-1.5 text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-md border border-rose-200 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                        </div>

                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
