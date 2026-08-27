import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { Calendar, BarChart2, PieChart as PieIcon, Users } from 'lucide-react';
import { Expense, CoupleSettings } from '../types';
import {
  getDailyChartData,
  getWeeklyChartData,
  getCategorySummaries,
  formatCurrency
} from '../utils/expenseUtils';

interface ChartsSectionProps {
  expenses: Expense[];
  selectedMonth: string;
  settings: CoupleSettings;
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  expenses,
  selectedMonth,
  settings
}) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'category' | 'comparison'>('daily');

  const dailyData = getDailyChartData(expenses, selectedMonth, settings);
  const weeklyData = getWeeklyChartData(expenses, selectedMonth);
  const categorySummaries = getCategorySummaries(expenses);

  const sym = settings.currencySymbol;

  // Custom Tooltip formatter for light theme cards
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg shadow-xl text-xs text-slate-200">
          <p className="font-bold mb-1 text-white">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between space-x-4 my-1">
              <span className="flex items-center space-x-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="font-medium text-slate-300">{entry.name}:</span>
              </span>
              <span className="font-bold text-white">{formatCurrency(entry.value, sym)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">
      
      {/* Header and Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <BarChart2 className="w-5 h-5 text-indigo-600" />
            <span>Análisis Gráfico de Gastos</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Evolución diaria, comparativa semanal y distribución de presupuesto</p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'daily'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Por Día</span>
          </button>

          <button
            onClick={() => setActiveTab('weekly')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'weekly'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Por Semana</span>
          </button>

          <button
            onClick={() => setActiveTab('category')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'category'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" />
            <span>Por Categoría</span>
          </button>

          <button
            onClick={() => setActiveTab('comparison')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'comparison'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Aportación</span>
          </button>
        </div>
      </div>

      {/* Chart View Content */}
      <div className="h-72 w-full">
        {expenses.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <BarChart2 className="w-10 h-10 mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">No hay gastos registrados en este período.</p>
            <p className="text-xs text-slate-400 mt-1">Haz clic en "+ Nuevo Gasto" para registrar tu primer gasto compartido.</p>
          </div>
        ) : (
          <>
            {/* 1. Daily Chart */}
            {activeTab === 'daily' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="dayLabel" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(val) => `${sym}${val}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="person1" name={settings.person1Name} stackId="a" fill="#4f46e5" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="person2" name={settings.person2Name} stackId="a" fill="#e11d48" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {/* 2. Weekly Chart */}
            {activeTab === 'weekly' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="weekLabel" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(val) => `${sym}${val}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="person1" name={settings.person1Name} fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="person2" name={settings.person2Name} fill="#e11d48" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {/* 3. Category Donut Chart */}
            {activeTab === 'category' && (
              <div className="h-full flex flex-col md:flex-row items-center justify-around">
                <div className="h-full w-full md:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categorySummaries}
                        dataKey="total"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                      >
                        {categorySummaries.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => formatCurrency(value, sym)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Category Legend List */}
                <div className="w-full md:w-1/2 overflow-y-auto max-h-60 space-y-1.5 pr-2 text-xs">
                  {categorySummaries.map((cat) => (
                    <div key={cat.category} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="font-bold text-slate-800">{cat.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-indigo-700">{formatCurrency(cat.total, sym)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Comparison Chart */}
            {activeTab === 'comparison' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    {
                      name: settings.person1Name,
                      Pagado: expenses.filter(e => e.paidBy === 'person1').reduce((a, b) => a + b.amount, 0),
                      'Cuota que le tocaba': expenses.reduce((acc, e) => {
                        if (e.splitType === 'shared_50_50') return acc + e.amount * 0.5;
                        if (e.splitType === 'paid_by_person1') return acc + e.amount;
                        if (e.splitType === 'custom_ratio') return acc + e.amount * ((e.customRatioPerson1 ?? 50) / 100);
                        return acc;
                      }, 0)
                    },
                    {
                      name: settings.person2Name,
                      Pagado: expenses.filter(e => e.paidBy === 'person2').reduce((a, b) => a + b.amount, 0),
                      'Cuota que le tocaba': expenses.reduce((acc, e) => {
                        if (e.splitType === 'shared_50_50') return acc + e.amount * 0.5;
                        if (e.splitType === 'paid_by_person2') return acc + e.amount;
                        if (e.splitType === 'custom_ratio') return acc + e.amount * ((e.customRatioPerson2 ?? 50) / 100);
                        return acc;
                      }, 0)
                    }
                  ]}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(val) => `${sym}${val}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="Pagado" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Cuota que le tocaba" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </>
        )}
      </div>

    </div>
  );
};
