import React, { useState, useEffect } from 'react';
import { X, DollarSign, Calendar, Tag, User, Layers, FileText, Percent, Check } from 'lucide-react';
import { Expense, CoupleSettings, SplitType } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/defaultCategories';

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expenseData: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;
  editingExpense?: Expense | null;
  settings: CoupleSettings;
  activePerson: 'person1' | 'person2';
}

export const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingExpense,
  settings,
  activePerson
}) => {
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('Alimento');
  const [customCategory, setCustomCategory] = useState<string>('');
  const [isCustomCat, setIsCustomCat] = useState<boolean>(false);
  const [subcategory, setSubcategory] = useState<string>('Compra afuera');
  const [customSubcategory, setCustomSubcategory] = useState<string>('');
  const [isCustomSub, setIsCustomSub] = useState<boolean>(false);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paidBy, setPaidBy] = useState<'person1' | 'person2'>(activePerson);
  const [splitType, setSplitType] = useState<SplitType>('shared_50_50');
  const [ratioPerson1, setRatioPerson1] = useState<number>(50);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Synchronize initial state when modal opens or editingExpense changes
  useEffect(() => {
    if (editingExpense) {
      setAmount(String(editingExpense.amount));
      setDescription(editingExpense.description);
      
      const catObj = DEFAULT_CATEGORIES.find(c => c.name === editingExpense.category);
      if (catObj) {
        setCategory(editingExpense.category);
        setIsCustomCat(false);
        setCustomCategory('');
        
        if (catObj.subcategories.includes(editingExpense.subcategory)) {
          setSubcategory(editingExpense.subcategory);
          setIsCustomSub(false);
        } else {
          setCustomSubcategory(editingExpense.subcategory);
          setIsCustomSub(true);
        }
      } else {
        setCustomCategory(editingExpense.category);
        setIsCustomCat(true);
        setCustomSubcategory(editingExpense.subcategory);
        setIsCustomSub(true);
      }

      setDate(editingExpense.date);
      setPaidBy(editingExpense.paidBy);
      setSplitType(editingExpense.splitType);
      setRatioPerson1(editingExpense.customRatioPerson1 ?? 50);
      setNotes(editingExpense.notes || '');
    } else {
      // Reset defaults for new expense
      setAmount('');
      setDescription('');
      setCategory('Alimento');
      setIsCustomCat(false);
      setCustomCategory('');
      setSubcategory('Compra afuera');
      setIsCustomSub(false);
      setCustomSubcategory('');
      setDate(new Date().toISOString().split('T')[0]);
      setPaidBy(activePerson);
      setSplitType('shared_50_50');
      setRatioPerson1(50);
      setNotes('');
    }
  }, [editingExpense, isOpen, activePerson]);

  if (!isOpen) return null;

  const currentCategoryDef = DEFAULT_CATEGORIES.find(c => c.name === category) || DEFAULT_CATEGORIES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Por favor ingresa un monto válido mayor a 0.');
      return;
    }

    const finalCategory = isCustomCat && customCategory.trim()
      ? customCategory.trim()
      : category;

    const finalSubcategory = isCustomSub && customSubcategory.trim()
      ? customSubcategory.trim()
      : subcategory;

    setIsSubmitting(true);
    try {
      await onSave({
        amount: parsedAmount,
        description: description.trim() || finalCategory,
        category: finalCategory,
        subcategory: finalSubcategory,
        date,
        paidBy,
        splitType,
        customRatioPerson1: ratioPerson1,
        customRatioPerson2: 100 - ratioPerson1,
        notes: notes.trim()
      });
      onClose();
    } catch (err) {
      console.error('Error saving expense:', err);
      alert('Ocurrió un error al guardar el gasto. Intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden shadow-xl my-8">
        
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100">
              <DollarSign className="w-5 h-5" />
            </span>
            <span>{editingExpense ? 'Editar Gasto' : 'Registrar Nuevo Gasto'}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-700 font-medium">
          
          {/* Amount Input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Monto del Gasto *
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-xl font-bold text-slate-400">{settings.currencySymbol}</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-2xl font-black text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Concepto / Descripción
            </label>
            <input
              type="text"
              placeholder="Ej. Recibo de Luz, Mandado Walmart, Cena..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category & Subcategory Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Category Dropdown / Custom Input */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
                  <Tag className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Categoría</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextCustom = !isCustomCat;
                    setIsCustomCat(nextCustom);
                    if (nextCustom) {
                      setIsCustomSub(true);
                    }
                  }}
                  className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  {isCustomCat ? 'Elegir lista' : '+ Otra'}
                </button>
              </div>

              {isCustomCat ? (
                <input
                  type="text"
                  placeholder="Escribe categoría..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    const newCat = DEFAULT_CATEGORIES.find(c => c.name === e.target.value);
                    if (newCat && newCat.subcategories.length > 0) {
                      setSubcategory(newCat.subcategories[0]);
                      setIsCustomSub(false);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Subcategory Dropdown / Custom Input */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Subcategoría</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomSub(!isCustomSub)}
                  className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  {isCustomSub ? 'Elegir lista' : '+ Otra'}
                </button>
              </div>

              {isCustomSub ? (
                <input
                  type="text"
                  placeholder="Escribe subcategoría..."
                  value={customSubcategory}
                  onChange={(e) => setCustomSubcategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  {currentCategoryDef.subcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              )}
            </div>

          </div>

          {/* Date & Who Paid Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Date */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span>Fecha</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Paid By */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
                <User className="w-3.5 h-3.5 text-indigo-600" />
                <span>¿Quién pagó?</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaidBy('person1')}
                  className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    paidBy === 'person1'
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {settings.person1Name}
                </button>
                <button
                  type="button"
                  onClick={() => setPaidBy('person2')}
                  className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    paidBy === 'person2'
                      ? 'bg-rose-50 border-rose-500 text-rose-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {settings.person2Name}
                </button>
              </div>
            </div>

          </div>

          {/* Division / Split Type */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              ¿Cómo se divide o maneja este gasto?
            </label>

            {(() => {
              const payerName = paidBy === 'person1' ? settings.person1Name : settings.person2Name;
              const otherName = paidBy === 'person1' ? settings.person2Name : settings.person1Name;
              const personalSplit = paidBy === 'person1' ? 'paid_by_person1' : 'paid_by_person2';
              const reimbursementSplit = paidBy === 'person1' ? 'paid_by_person2' : 'paid_by_person1';

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  
                  {/* 1. Shared 50/50 */}
                  <button
                    type="button"
                    onClick={() => setSplitType('shared_50_50')}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      splitType === 'shared_50_50'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>🤝 Gasto compartido</span>
                      {splitType === 'shared_50_50' && <Check className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1">Dividir mitad y mitad entre ambos</span>
                  </button>

                  {/* 2. Personal Expense (0% couple debt) */}
                  <button
                    type="button"
                    onClick={() => setSplitType(personalSplit)}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      splitType === personalSplit
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>👤 Personal de {payerName}</span>
                      {splitType === personalSplit && <Check className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1">Gasto propio. No suma deuda a pareja</span>
                  </button>

                  {/* 3. 100% Reimbursable or Debt Payment (Other person credited 100%) */}
                  <button
                    type="button"
                    onClick={() => setSplitType(reimbursementSplit)}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      splitType === reimbursementSplit
                        ? 'bg-amber-50 border-amber-500 text-amber-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>🔄 Abono / Reembolso 100% ({otherName})</span>
                      {splitType === reimbursementSplit && <Check className="w-4 h-4 text-amber-600" />}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1">{payerName} transfirió o pagó por {otherName}. Se le abona el 100%</span>
                  </button>

                  {/* 4. Custom Ratio */}
                  <button
                    type="button"
                    onClick={() => setSplitType('custom_ratio')}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      splitType === 'custom_ratio'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>⚖️ Proporción %</span>
                      {splitType === 'custom_ratio' && <Check className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1">División porcentual personalizada</span>
                  </button>

                </div>
              );
            })()}

            {/* Custom Ratio Slider */}
            {splitType === 'custom_ratio' && (
              <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-indigo-700">{settings.person1Name}: {ratioPerson1}%</span>
                  <span className="text-rose-700">{settings.person2Name}: {100 - ratioPerson1}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={ratioPerson1}
                  onChange={(e) => setRatioPerson1(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Notas o Detalles adicionales</span>
            </label>
            <textarea
              rows={2}
              placeholder="Notas opcionales (ej. ticket guardado, pagar antes del 15...)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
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
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all cursor-pointer uppercase tracking-wider text-xs"
            >
              {isSubmitting ? 'Guardando...' : editingExpense ? 'Guardar Cambios' : 'Registrar Gasto'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
