import React, { useState } from 'react';
import { Layers, Copy, Check, FileSpreadsheet, ChevronDown, ChevronRight, PieChart } from 'lucide-react';
import { Expense, CoupleSettings } from '../types';
import { getCategorySummaries, calculateBalance, formatCurrency } from '../utils/expenseUtils';

interface MonthlyConsolidatedViewProps {
  expenses: Expense[];
  selectedMonth: string;
  settings: CoupleSettings;
}

export const MonthlyConsolidatedView: React.FC<MonthlyConsolidatedViewProps> = ({
  expenses,
  selectedMonth,
  settings
}) => {
  const [expandedCategories, setExpandedCategories] = useState<{ [cat: string]: boolean }>({});
  const [copied, setCopied] = useState<boolean>(false);

  const categorySummaries = getCategorySummaries(expenses);
  const balance = calculateBalance(expenses, settings);
  const sym = settings.currencySymbol;

  const toggleExpand = (catName: string) => {
    setExpandedCategories(prev => ({ ...prev, [catName]: !prev[catName] }));
  };

  // Format summary text for WhatsApp sharing
  const handleCopyWhatsAppSummary = () => {
    let monthLabel = 'HISTÓRICO COMPLETO';
    if (selectedMonth && selectedMonth !== 'ALL') {
      const d = new Date(`${selectedMonth}-01T12:00:00`);
      if (!isNaN(d.getTime())) {
        monthLabel = d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      }
    }
    
    let text = `📊 *Resumen de Gastos Compartidos - ${monthLabel.toUpperCase()}*\n`;
    text += `───────────────\n`;
    text += `💰 *Total Gastado:* ${formatCurrency(balance.totalSpent, sym)}\n\n`;
    text += `👤 *${settings.person1Name} (Él):*\n`;
    text += `  • Pagó: ${formatCurrency(balance.person1PaidTotal, sym)}\n`;
    text += `  • Cuota: ${formatCurrency(balance.person1TotalShare, sym)}\n\n`;
    text += `👤 *${settings.person2Name} (Ella):*\n`;
    text += `  • Pagó: ${formatCurrency(balance.person2PaidTotal, sym)}\n`;
    text += `  • Cuota: ${formatCurrency(balance.person2TotalShare, sym)}\n\n`;
    text += `⚖️ *BALANCE FINAL:*\n`;
    
    if (balance.amountOwed === 0) {
      text += `✅ *Saldos completamente equilibrados.*\n`;
    } else {
      text += `👉 *${balance.debtorName}* le debe a *${balance.creditorName}*: ${formatCurrency(balance.amountOwed, sym)}\n`;
    }

    text += `\n📁 *Desglose por Categoría Principal:*\n`;
    categorySummaries.forEach(cat => {
      text += `• ${cat.category}: ${formatCurrency(cat.total, sym)}\n`;
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Export CSV file
  const handleExportCSV = () => {
    let csv = `Fecha,Categoría,Subcategoría,Descripción,Monto,Pagado Por,División,Notas\n`;
    expenses.forEach(e => {
      const paidName = e.paidBy === 'person1' ? settings.person1Name : settings.person2Name;
      csv += `"${e.date}","${e.category}","${e.subcategory}","${e.description.replace(/"/g, '""')}",${e.amount},"${paidName}","${e.splitType}","${(e.notes || '').replace(/"/g, '""')}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Gastos_Pareja_${selectedMonth}.csv`;
    a.click();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">
      
      {/* Header and Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>Balance Mensual Consolidado</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Desglose acumulado por categoría, subcategoría y porcentaje de aportación</p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Copy WhatsApp text */}
          <button
            onClick={handleCopyWhatsAppSummary}
            className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '¡Copiado!' : 'Copiar Resumen WhatsApp'}</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Category Table */}
      {categorySummaries.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-6 font-medium">No hay datos suficientes para consolidar en este mes.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="pb-3 pl-2">Categoría / Subcategoría</th>
                <th className="pb-3 text-right">Total</th>
                <th className="pb-3 text-right hidden md:table-cell">Pagó {settings.person1Name}</th>
                <th className="pb-3 text-right hidden md:table-cell">Pagó {settings.person2Name}</th>
                <th className="pb-3 text-right">Cuota {settings.person1Name}</th>
                <th className="pb-3 text-right">Cuota {settings.person2Name}</th>
                <th className="pb-3 text-right pr-2">% del Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categorySummaries.map((cat) => {
                const isExpanded = expandedCategories[cat.category];
                const pct = balance.totalSpent > 0 ? ((cat.total / balance.totalSpent) * 100).toFixed(1) : '0';

                return (
                  <React.Fragment key={cat.category}>
                    <tr
                      onClick={() => toggleExpand(cat.category)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors font-medium text-slate-800"
                    >
                      <td className="py-3 pl-2 flex items-center space-x-2">
                        <span className="text-slate-400">
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </span>
                        <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: cat.color }} />
                        <span className="font-bold text-slate-900">{cat.category}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.5 rounded border border-slate-200">
                          {cat.subcategories.length} subcat.
                        </span>
                      </td>
                      <td className="py-3 text-right font-black text-slate-900">
                        {formatCurrency(cat.total, sym)}
                      </td>
                      <td className="py-3 text-right hidden md:table-cell text-indigo-700 font-semibold">
                        {formatCurrency(cat.person1Paid, sym)}
                      </td>
                      <td className="py-3 text-right hidden md:table-cell text-rose-700 font-semibold">
                        {formatCurrency(cat.person2Paid, sym)}
                      </td>
                      <td className="py-3 text-right text-slate-600 font-medium">
                        {formatCurrency(cat.person1Share, sym)}
                      </td>
                      <td className="py-3 text-right text-slate-600 font-medium">
                        {formatCurrency(cat.person2Share, sym)}
                      </td>
                      <td className="py-3 text-right pr-2 font-bold text-indigo-600">
                        {pct}%
                      </td>
                    </tr>

                    {/* Subcategories Expanded Details */}
                    {isExpanded && cat.subcategories.map((sub) => (
                      <tr key={sub.name} className="bg-slate-50/70 text-[11px] text-slate-600">
                        <td className="py-2 pl-10 flex items-center space-x-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          <span className="font-medium text-slate-700">{sub.name}</span>
                        </td>
                        <td className="py-2 text-right font-bold text-slate-800">
                          {formatCurrency(sub.total, sym)}
                        </td>
                        <td className="py-2 text-right hidden md:table-cell">-</td>
                        <td className="py-2 text-right hidden md:table-cell">-</td>
                        <td className="py-2 text-right">-</td>
                        <td className="py-2 text-right">-</td>
                        <td className="py-2 text-right pr-2 text-slate-400 font-medium">
                          {cat.total > 0 ? ((sub.total / cat.total) * 100).toFixed(0) : 0}% de cat.
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 font-black text-slate-900 text-sm">
                <td className="pt-3 pl-2">TOTAL CONSOLIDADO</td>
                <td className="pt-3 text-right text-indigo-700">{formatCurrency(balance.totalSpent, sym)}</td>
                <td className="pt-3 text-right hidden md:table-cell text-indigo-700">{formatCurrency(balance.person1PaidTotal, sym)}</td>
                <td className="pt-3 text-right hidden md:table-cell text-rose-700">{formatCurrency(balance.person2PaidTotal, sym)}</td>
                <td className="pt-3 text-right text-slate-700">{formatCurrency(balance.person1TotalShare, sym)}</td>
                <td className="pt-3 text-right text-slate-700">{formatCurrency(balance.person2TotalShare, sym)}</td>
                <td className="pt-3 text-right pr-2 text-emerald-600">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

    </div>
  );
};
