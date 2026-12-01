import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Store,
  LayoutDashboard,
  HandCoins,
  Truck,
  Settings,
  Download,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Users,
  LockKeyhole,
  Boxes,
  ShoppingCart,
  ReceiptText,
  BarChart3,
  ClipboardList,
  WalletCards,
} from 'lucide-react';

export default function Sidebar({
  onOpenExportImport,
  settings,
  onToggleCollapse,
  onLock,
  overdueCount = 0,
  permissions = {},
}) {
  const isCollapsed = Boolean(settings?.sidebarCollapsed);
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard' },
    {
      path: '/loans',
      permission: 'loans',
      label: 'Customer Loans',
      icon: HandCoins,
      badge: overdueCount > 0 ? `${overdueCount} due` : null,
      badgeVariant: 'destructive',
    },
    { path: '/customers', label: 'Customers', icon: Users, permission: 'customers' },
    { path: '/supplier', label: 'Bread Supplier', icon: Truck, permission: 'supplies' },
    { path: '/items', label: 'Items', icon: Boxes, permission: 'products' },
    { path: '/inventory', label: 'Inventory', icon: ClipboardList, permission: 'products' },
    { path: '/sales', label: 'Point of Sale', icon: ShoppingCart, permission: 'sales' },
    { path: '/sales/history', label: 'Sales History', icon: ReceiptText, permission: 'sales' },
    { path: '/sales/report', label: 'Sales Report', icon: BarChart3, permission: 'sales' },
    { path: '/expenses', label: 'Expenses & Profit', icon: WalletCards, permission: 'reports' },
    { path: '/reports', label: 'Reports', icon: Download, permission: 'reports' },
    { path: '/settings', label: 'Settings', icon: Settings, permission: 'settings' },
  ];
  const visibleTabs = tabs.filter((tab) => permissions[tab.permission]);

  return (
    <aside
      className={`hidden md:flex print:hidden flex-col h-screen sticky top-0 bg-slate-900 text-white border-r border-slate-800 transition-all duration-300 z-30 flex-shrink-0 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Shop Brand Header */}
      <div className="h-16 flex items-center px-4 border-b border-slate-800 justify-between">
        <div
          onClick={() => navigate('/')}
          className="flex items-center space-x-3 cursor-pointer min-w-0"
        >
          <div className="bg-amber-600 p-2 rounded-xl text-slate-950 font-bold flex-shrink-0 shadow">
            <Store className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h1 className="text-base font-extrabold tracking-tight text-white leading-tight truncate">
                {settings?.shopName || "Fatty's Shop"}
              </h1>
              <span className="text-[11px] text-amber-500 font-medium block truncate">
                {settings?.shopSubtitle || 'Loans & Supplies Tracker'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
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
              title={isCollapsed ? tab.label : undefined}
              className={`relative w-full flex items-center rounded-xl text-sm font-semibold transition-all group ${
                isCollapsed ? 'justify-center p-3' : 'px-3.5 py-2.5 justify-between'
              } ${
                isActive
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-amber-600" />
              )}
              <div className="flex items-center space-x-3 min-w-0">
                <Icon
                  className={`w-5 h-5 flex-shrink-0 ${
                    isActive ? 'text-amber-500' : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{tab.label}</span>}
              </div>

              {!isCollapsed && tab.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                    isActive
                      ? 'bg-slate-950 text-white'
                      : 'bg-rose-600 text-white shadow-sm'
                  }`}
                >
                  <AlertTriangle className="w-2.5 h-2.5" />
                  <span>{tab.badge}</span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Area: Export button & Collapse toggle */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        <button
          onClick={onOpenExportImport}
          title={isCollapsed ? 'Download Records' : undefined}
          className={`w-full flex items-center justify-center rounded-xl text-xs font-bold transition-colors ${
            isCollapsed
              ? 'p-3 bg-slate-800 text-amber-500 hover:bg-slate-700'
              : 'px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 space-x-2'
          }`}
        >
          <Download className="w-4 h-4 text-amber-500 flex-shrink-0" />
          {!isCollapsed && <span>Download Records</span>}
        </button>

        <button
          onClick={onLock}
          title={isCollapsed ? 'Lock Shop' : undefined}
          className={`w-full flex items-center justify-center rounded-xl text-xs font-bold transition-colors ${
            isCollapsed ? 'p-3 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700' : 'px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 space-x-2'
          }`}
        >
          <LockKeyhole className="h-4 w-4 text-amber-500 flex-shrink-0" />
          {!isCollapsed && <span>Lock Shop</span>}
        </button>

        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center space-x-1">
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse Sidebar</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
