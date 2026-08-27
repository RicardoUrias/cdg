import React, { useState, useEffect } from 'react';
import {
  subscribeExpenses,
  subscribeSettings,
  addExpense,
  updateExpense,
  deleteExpense,
  updateCoupleSettings,
  seedInitialDataIfEmpty,
  DEFAULT_SETTINGS
} from './services/expenseService';
import { Expense, CoupleSettings } from './types';
import { calculateBalance, filterExpensesByMonth } from './utils/expenseUtils';

import { Navbar } from './components/Navbar';
import { SummaryCards } from './components/SummaryCards';
import { ChartsSection } from './components/ChartsSection';
import { MonthlyConsolidatedView } from './components/MonthlyConsolidatedView';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseFormModal } from './components/ExpenseFormModal';
import { SettingsModal } from './components/SettingsModal';
import { SettleUpModal } from './components/SettleUpModal';

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<CoupleSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  // Month state default 'ALL' so all imported historical expenses are visible immediately
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  // Available unique months from dataset
  const availableMonths = Array.from(
    new Set(expenses.map(e => e.date ? e.date.substring(0, 7) : '').filter(Boolean))
  ).sort().reverse();

  // Active person logging expenses ('person1' | 'person2')
  const [activePerson, setActivePerson] = useState<'person1' | 'person2'>('person1');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isSettleModalOpen, setIsSettleModalOpen] = useState<boolean>(false);

  // Setup Firestore real-time subscriptions
  useEffect(() => {
    // Seed initial demo expenses if database is empty
    seedInitialDataIfEmpty();

    const unsubExpenses = subscribeExpenses((data) => {
      setExpenses(data);
      setLoading(false);
    });

    const unsubSettings = subscribeSettings((data) => {
      setSettings(data);
    });

    return () => {
      unsubExpenses();
      unsubSettings();
    };
  }, []);

  // Filter expenses for selected month
  const monthlyExpenses = filterExpensesByMonth(expenses, selectedMonth);

  // Calculate live balance for selected month
  const monthBalance = calculateBalance(monthlyExpenses, settings);

  // Add or update expense handler
  const handleSaveExpense = async (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    if (editingExpense) {
      await updateExpense(editingExpense.id, expenseData);
    } else {
      await addExpense(expenseData);
    }
  };

  // Delete expense handler
  const handleDeleteExpense = async (id: string) => {
    await deleteExpense(id);
  };

  // Settle Up handler
  const handleRecordSettlement = async (
    paidBy: 'person1' | 'person2',
    amount: number,
    description: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const debtorIsPerson1 = paidBy === 'person1';
    
    await addExpense({
      amount,
      description,
      category: 'Abono / Transferencia',
      subcategory: 'Abono a Deuda',
      date: today,
      paidBy,
      splitType: debtorIsPerson1 ? 'paid_by_person2' : 'paid_by_person1',
      notes: 'Transferencia o abono a deuda de la pareja'
    });
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 font-sans antialiased pb-16">
      
      {/* Navigation Header */}
      <Navbar
        settings={settings}
        activePerson={activePerson}
        onToggleActivePerson={() => setActivePerson(p => p === 'person1' ? 'person2' : 'person1')}
        selectedMonth={selectedMonth}
        onMonthChange={(m) => setSelectedMonth(m)}
        availableMonths={availableMonths}
        onOpenAddModal={() => {
          setEditingExpense(null);
          setIsAddModalOpen(true);
        }}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400 space-y-3">
            <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-medium">Conectando con base de datos en tiempo real...</p>
          </div>
        ) : (
          <>
            {/* KPI Summary Cards */}
            <SummaryCards
              balance={monthBalance}
              settings={settings}
              selectedMonth={selectedMonth}
              onOpenSettleModal={() => setIsSettleModalOpen(true)}
            />

            {/* Charts Section */}
            <ChartsSection
              expenses={monthlyExpenses}
              selectedMonth={selectedMonth}
              settings={settings}
            />

            {/* Monthly Consolidated View */}
            <MonthlyConsolidatedView
              expenses={monthlyExpenses}
              selectedMonth={selectedMonth}
              settings={settings}
            />

            {/* Expenses Detailed Table List */}
            <ExpenseList
              expenses={monthlyExpenses}
              settings={settings}
              onEditExpense={(exp) => {
                setEditingExpense(exp);
                setIsAddModalOpen(true);
              }}
              onDeleteExpense={handleDeleteExpense}
            />
          </>
        )}

      </main>

      {/* Add / Edit Modal */}
      <ExpenseFormModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        editingExpense={editingExpense}
        settings={settings}
        activePerson={activePerson}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onSaveSettings={async (newSettings) => {
          await updateCoupleSettings(newSettings);
        }}
      />

      {/* Settle Up Modal */}
      <SettleUpModal
        isOpen={isSettleModalOpen}
        onClose={() => setIsSettleModalOpen(false)}
        balance={monthBalance}
        settings={settings}
        onRecordSettlement={handleRecordSettlement}
      />

    </div>
  );
}
