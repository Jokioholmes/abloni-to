export interface Item {
  category: string;
  name?: string;
  quantity: number;
  price: number;
  units?: number | null;
}

export interface Fee {
  name: string;
  amount: number;
}

interface BaseRecord {
  id: string;
  date: string;
  createdAt?: string;
  description?: string;
}

export interface Sale extends BaseRecord {
  type: 'sale';
  items: Item[];
}

export interface Purchase extends BaseRecord {
  type: 'purchase';
  items: Item[];
  fees?: Fee[];
  cash: number;
  place?: string;
}

export interface Expense extends BaseRecord {
  type: 'expense';
  amount: number;
  category?: string;
}

export type BusinessRecord = Sale | Purchase | Expense;
