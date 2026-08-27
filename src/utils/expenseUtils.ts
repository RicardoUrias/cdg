import { Expense, CategorySummary, CoupleSettings } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/defaultCategories';

export interface CoupleBalance {
  person1PaidTotal: number;
  person2PaidTotal: number;
  person1TotalShare: number;
  person2TotalShare: number;
  totalSpent: number;
  netBalance: number; // Positive = person2 owes person1, Negative = person1 owes person2
  debtorName: string;
  creditorName: string;
  amountOwed: number;
}

export function formatCurrency(amount: number, symbol: string = '$'): string {
  const formatted = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${symbol}${formatted}`;
}

/**
 * Calculates net balance and shares between couple for a set of expenses
 */
export function calculateBalance(expenses: Expense[], settings: CoupleSettings): CoupleBalance {
  let person1PaidTotal = 0;
  let person2PaidTotal = 0;
  let person1TotalShare = 0;
  let person2TotalShare = 0;

  for (const exp of expenses) {
    const amt = exp.amount;
    if (exp.paidBy === 'person1') {
      person1PaidTotal += amt;
    } else {
      person2PaidTotal += amt;
    }

    let p1Share = 0;
    let p2Share = 0;

    switch (exp.splitType) {
      case 'shared_50_50':
        p1Share = amt * 0.5;
        p2Share = amt * 0.5;
        break;
      case 'paid_by_person1':
        p1Share = amt;
        p2Share = 0;
        break;
      case 'paid_by_person2':
        p1Share = 0;
        p2Share = amt;
        break;
      case 'custom_ratio': {
        const ratio1 = (exp.customRatioPerson1 ?? 50) / 100;
        const ratio2 = (exp.customRatioPerson2 ?? 50) / 100;
        p1Share = amt * ratio1;
        p2Share = amt * ratio2;
        break;
      }
    }

    person1TotalShare += p1Share;
    person2TotalShare += p2Share;
  }

  const totalSpent = person1PaidTotal + person2PaidTotal;

  // What Person 1 paid minus what Person 1 was responsible for
  // If positive, Person 1 overpaid and Person 2 owes Person 1.
  const netBalance = person1PaidTotal - person1TotalShare;

  let debtorName = '';
  let creditorName = '';
  let amountOwed = Math.abs(netBalance);

  if (Math.abs(netBalance) < 0.01) {
    debtorName = '';
    creditorName = '';
    amountOwed = 0;
  } else if (netBalance > 0) {
    debtorName = settings.person2Name;
    creditorName = settings.person1Name;
  } else {
    debtorName = settings.person1Name;
    creditorName = settings.person2Name;
  }

  return {
    person1PaidTotal,
    person2PaidTotal,
    person1TotalShare,
    person2TotalShare,
    totalSpent,
    netBalance,
    debtorName,
    creditorName,
    amountOwed
  };
}

/**
 * Filter expenses by year-month string (e.g. "2026-08" or "ALL")
 */
export function filterExpensesByMonth(expenses: Expense[], monthStr: string): Expense[] {
  if (!monthStr || monthStr === 'ALL') return expenses;
  return expenses.filter(e => e.date && e.date.startsWith(monthStr));
}

/**
 * Monthly trend breakdown across all months (for ALL filter)
 */
export interface MonthlyTrendData {
  monthKey: string;
  monthLabel: string;
  person1: number;
  person2: number;
  total: number;
}

export function getMonthlyTrendData(expenses: Expense[]): MonthlyTrendData[] {
  const map: { [key: string]: { person1: number; person2: number; total: number } } = {};

  for (const exp of expenses) {
    if (!exp.date) continue;
    const key = exp.date.substring(0, 7); // YYYY-MM
    if (!map[key]) {
      map[key] = { person1: 0, person2: 0, total: 0 };
    }
    if (exp.paidBy === 'person1') {
      map[key].person1 += exp.amount;
    } else {
      map[key].person2 += exp.amount;
    }
    map[key].total += exp.amount;
  }

  const sortedKeys = Object.keys(map).sort();
  return sortedKeys.map(key => {
    const [y, m] = key.split('-');
    const dateObj = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
    const monthLabel = !isNaN(dateObj.getTime())
      ? dateObj.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' })
      : key;
    return {
      monthKey: key,
      monthLabel: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
      person1: map[key].person1,
      person2: map[key].person2,
      total: map[key].total
    };
  });
}

/**
 * Daily breakdown for charts
 */
export interface DailyChartData {
  date: string;
  dayLabel: string;
  person1: number;
  person2: number;
  total: number;
}

export function getDailyChartData(expenses: Expense[], yearMonth: string, settings: CoupleSettings): DailyChartData[] {
  if (!yearMonth || yearMonth === 'ALL') {
    // If ALL, map monthly trend data into daily structure format for seamless display
    const trend = getMonthlyTrendData(expenses);
    return trend.map(t => ({
      date: t.monthKey,
      dayLabel: t.monthLabel,
      person1: t.person1,
      person2: t.person2,
      total: t.total
    }));
  }

  const [yearStr, monthStr] = yearMonth.split('-');
  const year = parseInt(yearStr, 10) || new Date().getFullYear();
  const month = parseInt(monthStr, 10) || (new Date().getMonth() + 1);

  const daysInMonth = new Date(year, month, 0).getDate();
  const dailyMap: { [day: number]: { person1: number; person2: number; total: number } } = {};

  for (let d = 1; d <= daysInMonth; d++) {
    dailyMap[d] = { person1: 0, person2: 0, total: 0 };
  }

  for (const exp of expenses) {
    if (!exp.date || !exp.date.startsWith(yearMonth)) continue;
    const day = parseInt(exp.date.split('-')[2], 10);
    if (day && dailyMap[day]) {
      if (exp.paidBy === 'person1') {
        dailyMap[day].person1 += exp.amount;
      } else {
        dailyMap[day].person2 += exp.amount;
      }
      dailyMap[day].total += exp.amount;
    }
  }

  const result: DailyChartData[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const formattedDay = String(d).padStart(2, '0');
    result.push({
      date: `${yearMonth}-${formattedDay}`,
      dayLabel: `${d}`,
      person1: dailyMap[d].person1,
      person2: dailyMap[d].person2,
      total: dailyMap[d].total
    });
  }

  return result;
}

/**
 * Weekly breakdown for charts
 */
export interface WeeklyChartData {
  weekLabel: string;
  person1: number;
  person2: number;
  total: number;
}

export function getWeeklyChartData(expenses: Expense[], yearMonth: string): WeeklyChartData[] {
  if (!yearMonth || yearMonth === 'ALL') {
    const trend = getMonthlyTrendData(expenses);
    return trend.map(t => ({
      weekLabel: t.monthLabel,
      person1: t.person1,
      person2: t.person2,
      total: t.total
    }));
  }

  const weeklyMap: { [week: string]: { person1: number; person2: number; total: number } } = {
    'Semana 1 (1-7)': { person1: 0, person2: 0, total: 0 },
    'Semana 2 (8-14)': { person1: 0, person2: 0, total: 0 },
    'Semana 3 (15-21)': { person1: 0, person2: 0, total: 0 },
    'Semana 4 (22-28)': { person1: 0, person2: 0, total: 0 },
    'Semana 5 (29+)': { person1: 0, person2: 0, total: 0 },
  };

  for (const exp of expenses) {
    if (!exp.date || !exp.date.startsWith(yearMonth)) continue;
    const day = parseInt(exp.date.split('-')[2], 10);
    if (!day) continue;

    let weekKey = 'Semana 1 (1-7)';
    if (day >= 8 && day <= 14) weekKey = 'Semana 2 (8-14)';
    else if (day >= 15 && day <= 21) weekKey = 'Semana 3 (15-21)';
    else if (day >= 22 && day <= 28) weekKey = 'Semana 4 (22-28)';
    else if (day >= 29) weekKey = 'Semana 5 (29+)';

    if (exp.paidBy === 'person1') {
      weeklyMap[weekKey].person1 += exp.amount;
    } else {
      weeklyMap[weekKey].person2 += exp.amount;
    }
    weeklyMap[weekKey].total += exp.amount;
  }

  return Object.entries(weeklyMap).map(([weekLabel, val]) => ({
    weekLabel,
    person1: val.person1,
    person2: val.person2,
    total: val.total
  }));
}

/**
 * Category breakdown summary for consolidated view and donut chart
 */
export function getCategorySummaries(expenses: Expense[]): CategorySummary[] {
  const map: { [category: string]: CategorySummary } = {};

  for (const catDef of DEFAULT_CATEGORIES) {
    map[catDef.name] = {
      category: catDef.name,
      color: catDef.color,
      total: 0,
      person1Paid: 0,
      person2Paid: 0,
      person1Share: 0,
      person2Share: 0,
      subcategories: []
    };
  }

  for (const exp of expenses) {
    const catName = exp.category || 'Otros & Varios';
    if (!map[catName]) {
      map[catName] = {
        category: catName,
        color: '#9CA3AF',
        total: 0,
        person1Paid: 0,
        person2Paid: 0,
        person1Share: 0,
        person2Share: 0,
        subcategories: []
      };
    }

    const cat = map[catName];
    cat.total += exp.amount;

    if (exp.paidBy === 'person1') {
      cat.person1Paid += exp.amount;
    } else {
      cat.person2Paid += exp.amount;
    }

    let p1Share = 0;
    let p2Share = 0;
    if (exp.splitType === 'shared_50_50') {
      p1Share = exp.amount * 0.5;
      p2Share = exp.amount * 0.5;
    } else if (exp.splitType === 'paid_by_person1') {
      p1Share = exp.amount;
      p2Share = 0;
    } else if (exp.splitType === 'paid_by_person2') {
      p1Share = 0;
      p2Share = exp.amount;
    } else if (exp.splitType === 'custom_ratio') {
      p1Share = exp.amount * ((exp.customRatioPerson1 ?? 50) / 100);
      p2Share = exp.amount * ((exp.customRatioPerson2 ?? 50) / 100);
    }

    cat.person1Share += p1Share;
    cat.person2Share += p2Share;

    const subName = exp.subcategory || 'Varios';
    const existingSub = cat.subcategories.find(s => s.name === subName);
    if (existingSub) {
      existingSub.total += exp.amount;
    } else {
      cat.subcategories.push({ name: subName, total: exp.amount });
    }
  }

  return Object.values(map).filter(c => c.total > 0).sort((a, b) => b.total - a.total);
}
