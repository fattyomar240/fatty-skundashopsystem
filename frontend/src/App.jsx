import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LoanManager from './components/LoanManager';
import CustomersManager from './components/CustomersManager';
import SupplierManager from './components/SupplierManager';
import ReportsPage from './components/ReportsPage';
import ProductsManager from './components/ProductsManager';
import InventoryManager from './components/InventoryManager';
import SalesPOS from './components/SalesPOS';
import SalesHistory from './components/SalesHistory';
import SalesReports from './components/SalesReports';
import TillShiftManager from './components/TillShiftManager';
import SettingsManager from './components/SettingsManager';
import ExportImportModal from './components/ExportImportModal';
import ExpensesManager from './components/ExpensesManager';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import {
  getLoans,
  saveLoans,
  getCustomers,
  saveCustomers,
  getSupplies,
  saveSupplies,
  getExpenses,
  saveExpenses,
  getSettings,
  saveSettings,
  resetToDemoData,
} from './utils/storage';
import { isLoanOverdue } from './utils/formatters';
import LoginScreen from './components/LoginScreen';
import { getAccount, getCurrentUser, hasPermission, isUnlocked, lockSession } from './utils/auth';
import {
  closeTillShift,
  deleteSale,
  ensureDemoProducts,
  getOpenTillShift,
  getProducts,
  getSales,
  getTillShiftTotals,
  getTillShifts,
  saveProducts,
  saveSale,
  startTillShift,
  updateSale,
} from './utils/commerce';

export default function App() {
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState(getCustomers);
  const [supplies, setSupplies] = useState([]);
  const [products, setProducts] = useState(() => ensureDemoProducts());
  const [sales, setSales] = useState(getSales);
  const [tillShifts, setTillShifts] = useState(getTillShifts);
  const [activeShift, setActiveShift] = useState(getOpenTillShift);
  const [expenses, setExpenses] = useState(getExpenses);
  const [settings, setSettings] = useState(getSettings());
  const [isExportImportOpen, setIsExportImportOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(isUnlocked);
  const [currentUser, setCurrentUser] = useState(getCurrentUser);

  const handleLock = () => {
    lockSession();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const inactivityLimit = 15 * 60 * 1000;
    let lastActivity = Date.now();
    const recordActivity = () => { lastActivity = Date.now(); };
    const events = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, recordActivity, { passive: true }));

    const timer = window.setInterval(() => {
      if (Date.now() - lastActivity >= inactivityLimit) handleLock();
    }, 30 * 1000);

    return () => {
      events.forEach((event) => window.removeEventListener(event, recordActivity));
      window.clearInterval(timer);
    };
  }, [isAuthenticated]);

  // ── Dark Mode ──
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('omar_shop_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('omar_shop_dark_mode', JSON.stringify(isDark));
  }, [isDark]);

  const toggleDark = () => setIsDark((prev) => !prev);

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    const syncTillShift = (event) => {
      if (
        event.key !== null
        && event.key !== 'omar_shop_till_shifts'
        && event.key !== 'omar_shop_active_shop'
      ) return;
      setTillShifts(getTillShifts());
      setActiveShift(getOpenTillShift());
    };
    window.addEventListener('storage', syncTillShift);
    return () => window.removeEventListener('storage', syncTillShift);
  }, []);

  const refreshData = () => {
    setLoans(getLoans());
    setCustomers(getCustomers());
    setSupplies(getSupplies());
    setSettings(getSettings());
    setExpenses(getExpenses());
    setTillShifts(getTillShifts());
    setActiveShift(getOpenTillShift());
  };

  const handleSaveCustomers = (nextCustomers) => {
    if (!saveCustomers(nextCustomers)) {
      toast.error('Customers could not be saved');
      return false;
    }
    setCustomers(nextCustomers);
    return true;
  };

  const handleSaveExpenses = (nextExpenses) => {
    if (!saveExpenses(nextExpenses)) {
      toast.error('Expenses could not be saved');
      return false;
    }
    setExpenses(nextExpenses);
    return true;
  };

  const handleSaveSettings = (newSettings) => {
    const saved = saveSettings(newSettings);
    if (!saved) {
      toast.error('Settings could not be saved', {
        description: 'Browser storage may be unavailable or full.',
      });
      return false;
    }
    setSettings(newSettings);
    return true;
  };

  const handleToggleSidebarCollapse = () => {
    const updated = {
      ...settings,
      sidebarCollapsed: !settings.sidebarCollapsed,
    };
    handleSaveSettings(updated);
  };

  const handleSaveProducts = (nextProducts) => {
    saveProducts(nextProducts);
    setProducts(getProducts());
  };

  const handleCompleteSale = (sale) => {
    if (!activeShift) {
      toast.error('Open a till shift before completing a sale');
      return false;
    }
    const savedSale = saveSale({ ...sale, shiftId: activeShift.id });
    if (!savedSale) {
      toast.error('Sale could not be saved. Check browser storage and try again.');
      return false;
    }
    const nextProducts = products.map((product) => {
      const soldItem = sale.items.find((item) => item.id === product.id);
      return soldItem ? { ...product, stock: Number(product.stock) - Number(soldItem.quantity) } : product;
    });
    if (!saveProducts(nextProducts)) {
      deleteSale(savedSale.id);
      toast.error('Stock could not be saved. The sale was cancelled.');
      return false;
    }
    setProducts(nextProducts);
    setSales(getSales());
    return savedSale;
  };

  const handleStartShift = (openingCash) => {
    try {
      const shift = startTillShift({
        openingCash,
        openedBy: currentUser?.name,
        openedById: currentUser?.id,
      });
      setTillShifts(getTillShifts());
      setActiveShift(shift);
      return true;
    } catch (error) {
      toast.error(error.message || 'Till shift could not be opened');
      return false;
    }
  };

  const handleCloseShift = (countedCash) => {
    if (!activeShift) {
      toast.error('There is no open till shift to close');
      return false;
    }
    try {
      closeTillShift(activeShift.id, {
        countedCash,
        closedBy: currentUser?.name,
        totals: getTillShiftTotals(activeShift, sales),
      });
      setTillShifts(getTillShifts());
      setActiveShift(null);
      return true;
    } catch (error) {
      toast.error(error.message || 'Till shift could not be closed');
      return false;
    }
  };

  const handleRefundSale = (saleId) => {
    const sale = sales.find((item) => item.id === saleId);
    if (!sale || sale.status === 'Refunded') return;
    updateSale(saleId, { status: 'Refunded', refundedAt: new Date().toISOString() });
    const nextProducts = products.map((product) => {
      const refundedItem = sale.items.find((item) => item.id === product.id);
      return refundedItem ? { ...product, stock: Number(product.stock) + Number(refundedItem.quantity) } : product;
    });
    saveProducts(nextProducts);
    setProducts(nextProducts);
    setSales(getSales());
  };

  const handleResetDemo = () => {
    if (window.confirm('Reset all shop records to default demo data? Any unsaved changes will be replaced.')) {
      resetToDemoData();
      refreshData();
      toast.info('Reset to default demo data');
    }
  };

  // Loan Handlers
  const handleAddLoan = (newLoan) => {
    const updated = [newLoan, ...loans];
    setLoans(updated);
    saveLoans(updated);
    toast.success('Loan Created', {
      description: `GMD ${Number(newLoan.amount).toFixed(2)} recorded for ${newLoan.customerName}`,
    });
  };

  const handleUpdateLoan = (updatedLoan) => {
    const updated = loans.map((l) => (l.id === updatedLoan.id ? updatedLoan : l));
    setLoans(updated);
    saveLoans(updated);
    toast.info('Loan Updated', {
      description: `Details for ${updatedLoan.customerName} were updated.`,
    });
  };

  const handleDeleteLoan = (loanId) => {
    const updated = loans.filter((l) => l.id !== loanId);
    setLoans(updated);
    saveLoans(updated);
    toast.error('Loan Deleted', {
      description: 'The loan record was successfully removed.',
    });
  };

  const handleAddLoanPayment = (loanId, paymentAmount, date, note) => {
    const updated = loans.map((l) => {
      if (l.id === loanId) {
        const currentPaid = parseFloat(l.paidAmount) || 0;
        const newPaid = currentPaid + paymentAmount;
        const total = parseFloat(l.amount) || 0;
        const isFullyPaid = newPaid >= total;

        const newPayment = {
          id: 'pay-' + Date.now(),
          amount: paymentAmount,
          date: date || new Date().toISOString(),
          note: note || '',
        };

        return {
          ...l,
          paidAmount: newPaid,
          status: isFullyPaid ? 'Fully Paid' : 'Partially Paid',
          payments: [newPayment, ...(l.payments || [])],
        };
      }
      return l;
    });

    setLoans(updated);
    saveLoans(updated);
    toast.success('Repayment Recorded', {
      description: `Received GMD ${Number(paymentAmount).toFixed(2)} toward balance.`,
    });
  };

  // Bread Supplier Handlers
  const handleAddSupply = (newSupply) => {
    const updated = [newSupply, ...supplies];
    setSupplies(updated);
    saveSupplies(updated);
    toast.success('Delivery Recorded', {
      description: `${newSupply.quantity} loaves saved for ${newSupply.supplierName}`,
    });
  };

  const handleUpdateSupply = (updatedSupply) => {
    const updated = supplies.map((s) => (s.id === updatedSupply.id ? updatedSupply : s));
    setSupplies(updated);
    saveSupplies(updated);
    toast.info('Delivery Updated', {
      description: 'Supply batch details were updated.',
    });
  };

  const handleDeleteSupply = (supplyId) => {
    const updated = supplies.filter((s) => s.id !== supplyId);
    setSupplies(updated);
    saveSupplies(updated);
    toast.error('Delivery Deleted', {
      description: 'Supply delivery record was removed.',
    });
  };

  const overdueCount = loans.filter(isLoanOverdue).length;
  const isSidebarMode = settings?.navigationMode === 'sidebar';
  const permissions = Object.fromEntries([
    'dashboard', 'loans', 'customers', 'supplies', 'products', 'sales', 'reports', 'settings', 'userManagement', 'dataManagement', 'tillShifts'
  ].map((permission) => [permission, currentUser?.role === 'Admin' || Boolean(currentUser?.permissions?.[permission]) || hasPermission(permission)]));

  if (!isAuthenticated) {
    const handleUnlocked = () => {
      const account = getAccount();
      if (account?.shopName) {
        const updatedSettings = { ...settings, shopName: account.shopName };
        saveSettings(updatedSettings);
        setSettings(updatedSettings);
      }
      setCurrentUser(getCurrentUser());
      setIsAuthenticated(true);
    };
    return <LoginScreen settings={settings} onUnlocked={handleUnlocked} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-900 dark:text-slate-100 font-sans">
      {/* Desktop Sidebar */}
      {isSidebarMode && (
        <Sidebar
          onOpenExportImport={() => setIsExportImportOpen(true)}
          settings={settings}
          onToggleCollapse={handleToggleSidebarCollapse}
          overdueCount={overdueCount}
          permissions={permissions}
          onLock={handleLock}
          isDark={isDark}
          onToggleDark={toggleDark}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header / Navigation (Desktop when topbar mode, and always on mobile) */}
        <Navbar
          onOpenExportImport={() => setIsExportImportOpen(true)}
          settings={settings}
          permissions={permissions}
          isDark={isDark}
          onToggleDark={toggleDark}
        />

        {/* Main Workspace with React Router */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 md:pb-8">
          <Routes>
            <Route
              path="/"
              element={permissions.dashboard ? (
                <Dashboard
                  loans={loans}
                  supplies={supplies}
                  products={products}
                  sales={sales}
                  onOpenExportImport={() => setIsExportImportOpen(true)}
                  settings={settings}
                />
              ) : <Navigate to="/settings" replace />}
            />
            <Route
              path="/loans"
              element={permissions.loans ? (
                <LoanManager
                  loans={loans}
                  onAddLoan={handleAddLoan}
                  onUpdateLoan={handleUpdateLoan}
                  onDeleteLoan={handleDeleteLoan}
                  onAddPayment={handleAddLoanPayment}
                  settings={settings}
                />
              ) : <Navigate to="/" replace />}
            />
            <Route
              path="/customers"
              element={permissions.customers ? (
                <CustomersManager
                  loans={loans}
                  customers={customers}
                  onSaveCustomers={handleSaveCustomers}
                />
              ) : <Navigate to="/" replace />}
            />
            <Route
              path="/supplier"
              element={permissions.supplies ? (
                <SupplierManager
                  supplies={supplies}
                  onAddSupply={handleAddSupply}
                  onUpdateSupply={handleUpdateSupply}
                  onDeleteSupply={handleDeleteSupply}
                />
              ) : <Navigate to="/" replace />}
            />
            <Route path="/products" element={<Navigate to="/items" replace />} />
            <Route
              path="/items"
              element={permissions.products ? <ProductsManager products={products} onSaveProducts={handleSaveProducts} settings={settings} initialTab="items" /> : <Navigate to="/" replace />}
            />
            <Route
              path="/inventory"
              element={permissions.products ? <InventoryManager products={products} onSaveProducts={handleSaveProducts} settings={settings} /> : <Navigate to="/" replace />}
            />
            <Route
              path="/sales"
              element={permissions.sales ? <SalesPOS products={products} sales={sales} activeShift={activeShift} canManageShift={permissions.tillShifts} onCompleteSale={handleCompleteSale} settings={settings} /> : <Navigate to="/" replace />}
            />
            <Route
              path="/till-shifts"
              element={permissions.tillShifts ? (
                <TillShiftManager
                  shifts={tillShifts}
                  activeShift={activeShift}
                  sales={sales}
                  currentUser={currentUser}
                  onStartShift={handleStartShift}
                  onCloseShift={handleCloseShift}
                />
              ) : <Navigate to="/" replace />}
            />
            <Route
              path="/sales/history"
              element={permissions.sales ? <SalesHistory sales={sales} onRefund={handleRefundSale} settings={settings} /> : <Navigate to="/" replace />}
            />
            <Route
              path="/sales/report"
              element={permissions.sales ? <SalesReports sales={sales} settings={settings} /> : <Navigate to="/" replace />}
            />
            <Route
              path="/expenses"
              element={permissions.reports ? <ExpensesManager expenses={expenses} onSaveExpenses={handleSaveExpenses} sales={sales} products={products} /> : <Navigate to="/" replace />}
            />
            <Route
              path="/reports"
              element={permissions.reports ? <ReportsPage loans={loans} supplies={supplies} /> : <Navigate to="/" replace />}
            />
            <Route
              path="/settings"
              element={permissions.settings ? (
                <SettingsManager
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                  onResetDemoData={handleResetDemo}
                  onOpenExportImport={() => setIsExportImportOpen(true)}
                  onLock={handleLock}
                  permissions={permissions}
                />
              ) : <Navigate to="/" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="print:hidden bg-slate-900 dark:bg-black/40 dark:border-slate-800 text-slate-400 py-5 sm:py-6 text-center text-xs border-t border-slate-800 pb-[max(5.5rem,env(safe-area-inset-bottom))] md:pb-[max(1.25rem,env(safe-area-inset-bottom))]">

          <div className="max-w-7xl mx-auto px-4">
            <p className="font-semibold text-slate-300">
              {settings?.shopName || "Fatty's Shop"} Loans & Supplier Management System
            </p>
            <p className="mt-1 text-slate-500">
              All shop data is stored locally in your browser session for maximum speed & privacy.
            </p>
          </div>
        </footer>
      </div>

      {/* Export / Import Modal */}
      <ExportImportModal
        isOpen={isExportImportOpen}
        onClose={() => setIsExportImportOpen(false)}
        onDataChanged={refreshData}
      />

      {/* Modern Sonner Toast Notifications */}
      <Toaster />
    </div>
  );
}
