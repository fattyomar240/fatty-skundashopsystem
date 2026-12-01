import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Store, LayoutDashboard, HandCoins, Truck, Download, Settings, Users, Boxes, ShoppingCart, ReceiptText, BarChart3, ClipboardList, WalletCards } from 'lucide-react';

export default function Navbar({ onOpenExportImport, settings, permissions = {} }) {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { path: '/', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, permission: 'dashboard' },
    { path: '/loans', label: 'Customer Loans', shortLabel: 'Loans', icon: HandCoins, permission: 'loans' },
    { path: '/customers', label: 'Customers', shortLabel: 'Customers', icon: Users, permission: 'customers' },
    { path: '/supplier', label: 'Bread Supplier', shortLabel: 'Bread', icon: Truck, permission: 'supplies' },
    { path: '/items', label: 'Items', shortLabel: 'Items', icon: Boxes, permission: 'products' },
    { path: '/inventory', label: 'Inventory', shortLabel: 'Inventory', icon: ClipboardList, permission: 'inventory' },
    { path: '/till', label: 'Till', shortLabel: 'Till', icon: ShoppingCart, permission: 'sales' },
    { path: '/till-shifts', label: 'Till shifts', shortLabel: 'Shifts', icon: WalletCards, permission: 'tillShifts' },
    { path: '/sales/history', label: 'Sales History', shortLabel: 'History', icon: ReceiptText, permission: 'sales' },
    { path: '/sales/report', label: 'Sales Report', shortLabel: 'Sales report', icon: BarChart3, permission: 'sales' },
    { path: '/expenses', label: 'Expenses & Profit', shortLabel: 'Profit', icon: WalletCards, permission: 'reports' },
    { path: '/reports', label: 'Reports', shortLabel: 'Reports', icon: Download, permission: 'reports' },
    { path: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, permission: 'settings' },
  ];
  const visibleTabs = tabs.filter((tab) => permissions[tab.permission]);

  const isSidebarMode = settings?.navigationMode === 'sidebar';

  return (
    <>
      <header
        className={`${
          isSidebarMode ? 'md:hidden' : ''
        } print:hidden bg-slate-900 text-white shadow-md sticky top-0 z-40 pt-[env(safe-area-inset-top)]`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 h-14 sm:h-16">
            <div
              className="flex items-center space-x-2 sm:space-x-3 min-w-0 cursor-pointer"
              onClick={() => navigate('/')}
            >
              <div className="bg-amber-600 p-1.5 sm:p-2 rounded-lg text-slate-950 font-bold flex-shrink-0">
                <Store className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-bold tracking-tight text-white leading-none truncate">
                  {settings?.shopName || "Fatty's Shop"}
                </h1>
                <span className="hidden sm:block text-xs text-amber-500 font-medium truncate">
                  {settings?.shopSubtitle || 'Loans & Supplies Tracker'}
                </span>
              </div>
            </div>

            <nav className="hidden md:flex min-w-0 flex-1 justify-start gap-2 overflow-x-auto px-2">
              {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive =
                  tab.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(tab.path);

                return (
                  <button
                    key={tab.path}
                    onClick={() => navigate(tab.path)}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-800 text-white shadow-none border-b-2 border-amber-600 rounded-b-none'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              onClick={onOpenExportImport}
              className="flex items-center space-x-1.5 px-3 py-2 min-h-10 bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-400 rounded-lg text-xs font-bold transition-colors flex-shrink-0"
              title="Download or restore records"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-40 overflow-x-auto bg-slate-900 border-t border-slate-800 pb-[max(0.4rem,env(safe-area-inset-bottom))]">
        <div className="flex w-max min-w-full px-1 pt-1.5">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(tab.path);

            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`flex w-16 flex-none flex-col items-center justify-center min-h-[52px] py-1 px-2 rounded-lg text-[11px] font-semibold ${
                  isActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="truncate w-full text-center">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
