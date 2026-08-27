import React, { useState, useEffect } from 'react';
import { X, CheckCircle, ArrowRight, DollarSign } from 'lucide-react';
import { CoupleSettings } from '../types';
import { CoupleBalance, formatCurrency } from '../utils/expenseUtils';

interface SettleUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: CoupleBalance;
  settings: CoupleSettings;
  onRecordSettlement: (paidBy: 'person1' | 'person2', amount: number, description: string) => Promise<void>;
}

export const SettleUpModal: React.FC<SettleUpModalProps> = ({
  isOpen,
  onClose,
  balance,
  settings,
  onRecordSettlement
}) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedPayer, setSelectedPayer] = useState<'person1' | 'person2'>('person1');

  // Debtor is the person who owes money
  const debtorIsPerson1 = balance.debtorName === settings.person1Name;
  const defaultDebtorPaidBy = debtorIsPerson1 ? 'person1' : 'person2';

  useEffect(() => {
    if (isOpen) {
      setAmountStr(balance.amountOwed > 0 ? String(balance.amountOwed) : '');
      setSelectedPayer(defaultDebtorPaidBy);
    }
  }, [isOpen, balance.amountOwed, defaultDebtorPaidBy]);

  if (!isOpen) return null;

  const sym = settings.currencySymbol;
  const parsedAmount = parseFloat(amountStr) || 0;
  const totalOwed = balance.amountOwed;

  const payerName = selectedPayer === 'person1' ? settings.person1Name : settings.person2Name;
  const receiverName = selectedPayer === 'person1' ? settings.person2Name : settings.person1Name;

  const isFullSettlement = Math.abs(parsedAmount - totalOwed) < 0.01;
  const remainingDebt = Math.max(0, totalOwed - parsedAmount);

  const handleSettle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      alert('Ingresa un monto válido mayor a 0');
      return;
    }

    setIsSubmitting(true);
    try {
      const desc = isFullSettlement
        ? `Pago de Liquidadión Total de ${payerName} a ${receiverName}`
        : `Abono Parcial a Deuda de ${payerName} a ${receiverName}`;
      
      await onRecordSettlement(selectedPayer, parsedAmount, desc);
      onClose();
    } catch (err) {
      console.error('Error settling balance:', err);
      alert('Error registrando el pago de ajuste.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md overflow-hidden shadow-xl">
        
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
              <CheckCircle className="w-5 h-5" />
            </span>
            <span>Registrar Abono o Saldar Cuentas</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSettle} className="p-6 space-y-4 text-xs text-slate-700 font-medium">
          
          {/* Current Debt Status */}
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Estado de deuda actual:</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {balance.amountOwed > 0 ? (
                  <span>
                    <strong className="text-rose-600">{balance.debtorName}</strong> le debe{' '}
                    <strong className="text-emerald-600">{formatCurrency(balance.amountOwed, sym)}</strong> a{' '}
                    <strong>{balance.creditorName}</strong>
                  </span>
                ) : (
                  <span className="text-emerald-600">¡Las cuentas están en $0.00 al día!</span>
                )}
              </div>
            </div>
          </div>

          {/* Payer Selection */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              ¿Quién entrega / transfiere el dinero?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedPayer('person1')}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  selectedPayer === 'person1'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {settings.person1Name}
              </button>
              <button
                type="button"
                onClick={() => setSelectedPayer('person2')}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  selectedPayer === 'person2'
                    ? 'bg-rose-50 border-rose-500 text-rose-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {settings.person2Name}
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Monto del Abono / Pago
              </label>
              {balance.amountOwed > 0 && (
                <button
                  type="button"
                  onClick={() => setAmountStr(String(balance.amountOwed))}
                  className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
                >
                  Usar Total ({formatCurrency(balance.amountOwed, sym)})
                </button>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-bold">
                <DollarSign className="w-4 h-4" />
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-lg font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Transfer Summary Preview */}
          {parsedAmount > 0 && (
            <div className="bg-emerald-50/70 border border-emerald-200 p-3 rounded-lg space-y-1">
              <div className="flex items-center justify-between font-bold text-emerald-900">
                <span className="flex items-center space-x-1.5">
                  <span>💸 {payerName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{receiverName}</span>
                </span>
                <span className="text-sm font-black">{formatCurrency(parsedAmount, sym)}</span>
              </div>

              {balance.amountOwed > 0 && selectedPayer === defaultDebtorPaidBy && (
                <div className="text-[11px] text-emerald-700 pt-1 border-t border-emerald-200/60">
                  {isFullSettlement ? (
                    <span className="font-bold">✨ ¡Saldará la deuda por completo ($0.00 restante)!</span>
                  ) : (
                    <span>
                      Deuda restante estimada: <strong>{formatCurrency(remainingDebt, sym)}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 font-bold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || parsedAmount <= 0}
              className="px-5 py-2 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 shadow-sm transition-all cursor-pointer uppercase tracking-wider text-xs"
            >
              {isSubmitting
                ? 'Procesando...'
                : isFullSettlement
                ? 'Liquidar Totalidad'
                : `Registrar Abono ${parsedAmount > 0 ? formatCurrency(parsedAmount, sym) : ''}`}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

