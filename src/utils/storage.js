// LocalStorage helper utilities with initial demo data

import { DEMO_PRODUCTS, getProducts, getSales, getStockAdjustments, saveProducts, saveSale, saveStockAdjustment } from './commerce';

const LOANS_KEY = 'Fatty_shop_loans';
const SUPPLIES_KEY = 'Fatty_shop_supplies';
const EXPENSES_KEY = 'Fatty_shop_expenses';

const INITIAL_LOANS = [
  {
    id: 'loan-1',
    customerName: 'John Doe',
    phone: '+220 555-0192',
    amount: 25.0,
    paidAmount: 10.0,
    date: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
    notes: 'Bought groceries & milk',
    status: 'Partially Paid',
    payments: [
      {
        id: 'pay-1',
        amount: 10.0,
        date: new Date(Date.now() - 86400000 * 1).toISOString(),
        note: 'Partial payment made',
      },
    ],
  },
  {
    id: 'loan-2',
    customerName: 'Sarah Smith',
    phone: '+220 755-0144',
    amount: 15.5,
    paidAmount: 0.0,
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    notes: '2 loaves of bread and snacks',
    status: 'Pending',
    payments: [],
  },
];

const INITIAL_SUPPLIES = [
  {
    id: 'sup-1',
    supplierName: 'Michael Baker',
    phone: '555-0888',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    quantity: 50,
    unitPrice: 1.2,
    totalCost: 60.0,
    amountPaid: 60.0,
    status: 'Paid',
    notes: 'Fresh morning batch delivered',
  },
  {
    id: 'sup-2',
    supplierName: 'Michael Baker',
    phone: '555-0888',
    date: new Date().toISOString(),
    quantity: 60,
    unitPrice: 1.2,
    totalCost: 72.0,
    amountPaid: 40.0,
    status: 'Credit',
    notes: 'Partial payment given at delivery',
  },
];

export const getLoans = () => {
  try {
    const data = localStorage.getItem(LOANS_KEY);
    if (!data) {
      localStorage.setItem(LOANS_KEY, JSON.stringify(INITIAL_LOANS));
      return INITIAL_LOANS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading loans from localStorage:', error);
    return INITIAL_LOANS;
  }
};

export const saveLoans = (loans) => {
  try {
    localStorage.setItem(LOANS_KEY, JSON.stringify(loans));
  } catch (error) {
    console.error('Error saving loans to localStorage:', error);
  }
};

export const getSupplies = () => {
  try {
    const data = localStorage.getItem(SUPPLIES_KEY);
    if (!data) {
      localStorage.setItem(SUPPLIES_KEY, JSON.stringify(INITIAL_SUPPLIES));
      return INITIAL_SUPPLIES;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading supplies from localStorage:', error);
    return INITIAL_SUPPLIES;
  }
};

export const saveSupplies = (supplies) => {
  try {
    localStorage.setItem(SUPPLIES_KEY, JSON.stringify(supplies));
  } catch (error) {
    console.error('Error saving supplies to localStorage:', error);
  }
};

export const getExpenses = () => {
  try {
    const data = localStorage.getItem(EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading expenses from localStorage:', error);
    return [];
  }
};

export const saveExpenses = (expenses) => {
  try {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return true;
  } catch (error) {
    console.error('Error saving expenses to localStorage:', error);
    return false;
  }
};

const SETTINGS_KEY = 'Fatty_shop_settings';

export const DEFAULT_SETTINGS = {
  shopName: "Fatty's Shop",
  shopSubtitle: "Loans & Supplies Tracker",
  shopLogo: '',
  shopPhone: '',
  shopAddress: '',
  shopEmail: '',
  brandColor: '#1e3a8a',
  breadColor: '#d97706',
  navigationMode: 'sidebar', // 'sidebar' | 'topbar'
  sidebarCollapsed: false,
  showOverdueAlert: true,
  overdueNotifications: true,
  whatsappReminders: true,
  loanPdfStatements: true,
  showPhoneInStatements: true,
  showNotesInStatements: true,
  compactLoanTable: false,
  confirmDestructiveActions: true,
  dashboardWidgets: {
    customerLoansDue: true,
    totalLoansCollected: true,
    breadBalanceOwed: true,
    breadReceivedToday: true,
    recentLoans: true,
    recentDeliveries: true,
    salesToday: true,
    activeProducts: true,
    unitsInStock: true,
    lowStock: true,
    outOfStock: true,
    refunds: true,
    attentionQueue: true,
  },
};

export const getSettings = () => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(data);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      dashboardWidgets: {
        ...DEFAULT_SETTINGS.dashboardWidgets,
        ...(parsed.dashboardWidgets || {}),
      },
    };
  } catch (error) {
    console.error('Error reading settings from localStorage:', error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings to localStorage:', error);
    return false;
  }
};

export const exportAllData = () => {
  const loans = getLoans();
  const supplies = getSupplies();
  const expenses = getExpenses();
  const commerceProducts = getProducts();
  const commerceSales = getSales();
  const stockAdjustments = getStockAdjustments();
  const settings = getSettings();
  const backup = {
    exportDate: new Date().toISOString(),
    version: '1.0',
    loans,
    supplies,
    expenses,
    products: commerceProducts,
    sales: commerceSales,
    stockAdjustments,
    settings,
  };
  return JSON.stringify(backup, null, 2);
};

export const importAllData = (jsonString) => {
  try {
    const data = JSON.parse(jsonString);
    if (Array.isArray(data.loans) && Array.isArray(data.supplies)) {
      saveLoans(data.loans);
      saveSupplies(data.supplies);
      if (Array.isArray(data.expenses)) saveExpenses(data.expenses);
      if (Array.isArray(data.products)) saveProducts(data.products);
      if (Array.isArray(data.sales)) data.sales.forEach((sale) => saveSale(sale));
      if (Array.isArray(data.stockAdjustments)) data.stockAdjustments.forEach((adjustment) => saveStockAdjustment(adjustment));
      if (data.settings && typeof data.settings === 'object') {
        saveSettings(data.settings);
      }
      return { success: true, countLoans: data.loans.length, countSupplies: data.supplies.length };
    } else {
      return { success: false, error: 'Invalid backup file format.' };
    }
  } catch (error) {
    return { success: false, error: 'Failed to parse JSON backup file.' };
  }
};

export const resetToDemoData = () => {
  localStorage.setItem(LOANS_KEY, JSON.stringify(INITIAL_LOANS));
  localStorage.setItem(SUPPLIES_KEY, JSON.stringify(INITIAL_SUPPLIES));
  localStorage.removeItem(EXPENSES_KEY);
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
  saveProducts(DEMO_PRODUCTS);
  localStorage.removeItem('omar_shop_sales');
  localStorage.removeItem('omar_shop_stock_adjustments');
};
