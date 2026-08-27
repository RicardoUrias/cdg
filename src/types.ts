export type SplitType = 'shared_50_50' | 'paid_by_person1' | 'paid_by_person2' | 'custom_ratio';

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  subcategory: string;
  date: string; // ISO string YYYY-MM-DD
  paidBy: 'person1' | 'person2';
  splitType: SplitType;
  customRatioPerson1?: number; // percentage (0-100) or exact amount
  customRatioPerson2?: number;
  notes?: string;
  createdAt: string;
}

export interface CategoryDef {
  id: string;
  name: string;
  color: string;
  iconName: string;
  subcategories: string[];
}

export interface CoupleSettings {
  person1Name: string;
  person2Name: string;
  monthlyBudget: number;
  currencySymbol: string;
  updatedAt?: string;
}

export interface FilterState {
  selectedMonth: string; // YYYY-MM
  category: string;
  subcategory: string;
  paidBy: 'all' | 'person1' | 'person2';
  searchQuery: string;
}

export interface CategorySummary {
  category: string;
  color: string;
  total: number;
  person1Paid: number;
  person2Paid: number;
  person1Share: number;
  person2Share: number;
  subcategories: {
    name: string;
    total: number;
  }[];
}
