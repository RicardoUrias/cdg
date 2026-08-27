import React, { useState, useEffect } from 'react';
import { X, Settings, User, DollarSign, Database, Check } from 'lucide-react';
import { CoupleSettings } from '../types';
import { seedInitialDataIfEmpty } from '../services/expenseService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: CoupleSettings;
  onSaveSettings: (newSettings: Partial<CoupleSettings>) => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings
}) => {
  const [person1Name, setPerson1Name] = useState<string>(settings.person1Name);
  const [person2Name, setPerson2Name] = useState<string>(settings.person2Name);
  const [monthlyBudget, setMonthlyBudget] = useState<string>(String(settings.monthlyBudget));
  const [currencySymbol, setCurrencySymbol] = useState<string>(settings.currencySymbol);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);

  useEffect(() => {
    setPerson1Name(settings.person1Name);
    setPerson2Name(settings.person2Name);
    setMonthlyBudget(String(settings.monthlyBudget));
    setCurrencySymbol(settings.currencySymbol);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveSettings({
        person1Name: person1Name.trim() || 'Él',
        person2Name: person2Name.trim() || 'Ella',
        monthlyBudget: parseFloat(monthlyBudget) || 25000,
        currencySymbol: currencySymbol.trim() || '$'
      });
      onClose();
    } catch (err) {
      console.error('Error updating settings:', err);
      alert('Error guardando la configuración.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedDemo = async () => {
    setIsSeeding(true);
    try {
      await seedInitialDataIfEmpty();
      alert('Se cargaron gastos de muestra correctamente.');
    } catch (err) {
      console.error('Seed error:', err);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md overflow-hidden shadow-xl">
        
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100">
              <Settings className="w-5 h-5" />
            </span>
            <span>Configuración de Pareja</span>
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
          
          {/* Names */}
          <div className="space-y-3">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>Nombres de la Pareja</span>
            </label>

            <div>
              <label className="block text-[10px] text-slate-500 font-semibold mb-1">Nombre Persona 1:</label>
              <input
                type="text"
                required
                value={person1Name}
                onChange={(e) => setPerson1Name(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 font-semibold mb-1">Nombre Persona 2:</label>
              <input
                type="text"
                required
                value={person2Name}
                onChange={(e) => setPerson2Name(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Budget & Currency */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
                <DollarSign className="w-3.5 h-3.5 text-indigo-600" />
                <span>Presupuesto Mensual</span>
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Moneda / Símbolo
              </label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Seed Demo Data Button */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSeedDemo}
              disabled={isSeeding}
              className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isSeeding ? 'Cargando datos...' : 'Cargar Gastos de Muestra (Demo)'}</span>
            </button>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-lg text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 font-bold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all cursor-pointer uppercase tracking-wider text-xs"
            >
              {isSaving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
