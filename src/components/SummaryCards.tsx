import React from 'react';
import { Wallet, Scale, ArrowRight, CheckCircle2, TrendingUp, AlertTriangle } from 'lucide-react';
import { CoupleSettings } from '../types';
import { CoupleBalance, formatCurrency } from '../utils/expenseUtils';

interface SummaryCardsProps {
  balance: CoupleBalance;
  settings: CoupleSettings;
  onOpenSettleModal: () => void;
  selectedMonth?: string;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  balance,
  settings,
  onOpenSettleModal,
  selectedMonth
}) => {
  const sym = settings.currencySymbol;
  const budget = settings.monthlyBudget || 1;
  const budgetPercent = Math.min(Math.round((balance.totalSpent / budget) * 100), 100);
  const isOverBudget = balance.totalSpent > budget;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* 1. Total Spent Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {selectedMonth === 'ALL' ? 'Total Gastado (Histórico)' : 'Total Gastado en el Mes'}
            </span>
            <div className="p-1.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            {formatCurrency(balance.totalSpent, sym)}
          </div>
        </div>
        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <span>Aportación conjunta</span>
          <span className="text-emerald-600 font-bold">100% Sincronizado</span>
        </div>
      </div>

      {/* 2. Person 1 Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">{settings.person1Name}</span>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md">
              Aportante 1
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">
            {formatCurrency(balance.person1PaidTotal, sym)}
            <span className="text-xs font-normal text-slate-400 ml-1">pagados</span>
          </div>
        </div>
        <div className="text-[11px] text-slate-500 mt-2 flex justify-between items-center pt-2 border-t border-slate-100 font-medium">
          <span>Cuota sugerida:</span>
          <span className="font-bold text-slate-800">{formatCurrency(balance.person1TotalShare, sym)}</span>
        </div>
      </div>

      {/* 3. Person 2 Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-rose-600">{settings.person2Name}</span>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 rounded-md">
              Aportante 2
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">
            {formatCurrency(balance.person2PaidTotal, sym)}
            <span className="text-xs font-normal text-slate-400 ml-1">pagados</span>
          </div>
        </div>
        <div className="text-[11px] text-slate-500 mt-2 flex justify-between items-center pt-2 border-t border-slate-100 font-medium">
          <span>Cuota sugerida:</span>
          <span className="font-bold text-slate-800">{formatCurrency(balance.person2TotalShare, sym)}</span>
        </div>
      </div>

      {/* 4. Balance & Settlement Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm text-white flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Balance Compensatorio</span>
            <Scale className="w-4 h-4 text-indigo-400" />
          </div>

          {balance.amountOwed === 0 ? (
            <div className="my-1">
              <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Cuentas Saldadas</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Nadie se debe nada en este período.</p>
            </div>
          ) : (
            <div className="my-1">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-amber-300">{balance.debtorName}</span> le debe a{' '}
                <span className="font-bold text-indigo-300">{balance.creditorName}</span>:
              </div>
              <div className="text-2xl font-black text-amber-400 mt-0.5">
                {formatCurrency(balance.amountOwed, sym)}
              </div>
            </div>
          )}
        </div>

        {balance.amountOwed > 0 && (
          <button
            onClick={onOpenSettleModal}
            className="mt-3 w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-1 transition-colors cursor-pointer uppercase tracking-wider"
          >
            <span>Saldar Cuentas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Full width budget progress bar banner */}
      <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg border ${isOverBudget ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
            {isOverBudget ? <AlertTriangle className="w-4 h-4" /> : <TrendingUp className="w-4 h-4 text-indigo-600" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-800">Presupuesto Mensual:</span>
              <span className="text-xs font-black text-indigo-600">{formatCurrency(budget, sym)}</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Ejecutado: <span className="text-slate-800 font-bold">{formatCurrency(balance.totalSpent, sym)}</span> ({budgetPercent}%)
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full sm:w-64 flex flex-col space-y-1">
          <div className="flex justify-between text-[10px] font-bold text-slate-400">
            <span>0%</span>
            <span>{budgetPercent}%</span>
            <span>100%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
            <div
              className={`h-full transition-all duration-500 ${
                isOverBudget
                  ? 'bg-rose-500'
                  : budgetPercent > 80
                  ? 'bg-amber-500'
                  : 'bg-indigo-600'
              }`}
              style={{ width: `${Math.min(budgetPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>

    </div>
  );
};
