// import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HandCoins, Truck, PlusCircle, CheckCircle, Clock, ArrowRight, Download, AlertTriangle, Bell, ShoppingCart, Package, TrendingUp, ReceiptText, Boxes, WifiOff } from 'lucide-react';
import SummaryCard from './SummaryCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDateTime, isLoanOverdue } from '../utils/formatters';

export default function Dashboard({
  loans,
  supplies,
  products = [],
  sales = [],
  onOpenExportImport,
  settings,
}) {
  const navigate = useNavigate();
  const shopName = settings?.shopName || "Fatty's Shop";
  const widgets = settings?.dashboardWidgets || {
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
  };

  // Calculations for Loans
  const totalLoaned = loans.reduce((acc, l) => acc + (parseFloat(l.amount) || 0), 0);
  const totalLoanPaid = loans.reduce((acc, l) => acc + (parseFloat(l.paidAmount) || 0), 0);
  const totalLoanOutstanding = totalLoaned - totalLoanPaid;
  const pendingLoansCount = loans.filter((l) => l.status !== 'Fully Paid').length;

  const overdueLoans = loans.filter(isLoanOverdue);
  const overdueAmount = overdueLoans.reduce(
    (acc, l) => acc + ((parseFloat(l.amount) || 0) - (parseFloat(l.paidAmount) || 0)),
    0
  );

  // Calculations for Bread Supplier
  const totalSupplierCost = supplies.reduce((acc, s) => acc + (parseFloat(s.totalCost) || 0), 0);
  const totalSupplierPaid = supplies.reduce((acc, s) => acc + (parseFloat(s.amountPaid) || 0), 0);
  const totalSupplierOwed = totalSupplierCost - totalSupplierPaid;

  const todayStr = new Date().toISOString().split('T')[0];
  const todaySupplies = supplies.filter(
    (s) => s.date && s.date.split('T')[0] === todayStr
  );
  const todayBreadCount = todaySupplies.reduce((acc, s) => acc + (parseInt(s.quantity) || 0), 0);

  const todaySales = sales.filter((sale) => sale.createdAt?.slice(0, 10) === todayStr && sale.status !== 'Refunded');
  const todaySalesTotal = todaySales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const refundedSales = sales.filter((sale) => sale.status === 'Refunded');
  const unitsInStock = products.reduce((total, product) => total + (Number(product.stock) || 0), 0);
  const outOfStockProducts = products.filter((product) => Number(product.stock) <= 0);
  const lowStockProducts = products.filter((product) => {
    const stock = Number(product.stock) || 0;
    const lowStockThreshold = Math.max(1, Number(product.lowStock) || 0);
    return stock > 0 && stock <= lowStockThreshold;
  });
  const pendingSyncCount = sales.filter((sale) => sale.syncStatus === 'pending').length;

  // Recent 5 loans & supplies
  const recentLoans = [...loans].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const recentSupplies = [...supplies].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const showOverdueBanner = (settings?.showOverdueAlert ?? true) && overdueLoans.length > 0;

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Operations Header */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">{shopName}</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Offline ready</span>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="button" variant="amber" onClick={() => navigate('/sales')}><ShoppingCart className="mr-2 h-4 w-4" />New sale</Button>
            <Button type="button" variant="indigo" onClick={() => navigate('/products')}><Package className="mr-2 h-4 w-4" />Add product</Button>
            <Button type="button" variant="outline" onClick={onOpenExportImport} className="col-span-2 sm:col-span-1"><Download className="mr-2 h-4 w-4" />Backup</Button>
          </div>
        </div>
      </div>

      {/* Overdue Warning Alert Banner */}
      {showOverdueBanner && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-slate-900">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2.5 bg-rose-100 rounded-xl text-rose-600 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-sm text-rose-950 flex items-center gap-2">
                <span>{overdueLoans.length} Overdue Customer Loan{overdueLoans.length > 1 ? 's' : ''} Require Attention</span>
                <Badge variant="destructive" className="font-bold text-[10px] px-2 py-0">
                  Past Due
                </Badge>
              </h4>
              <p className="text-xs text-rose-800/90 mt-0.5">
                Total overdue balance: <strong>{formatCurrency(overdueAmount)}</strong>. Send quick WhatsApp reminders to request settlement.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => navigate('/loans?filter=overdue')}
            className="whitespace-nowrap flex items-center space-x-1.5 w-full sm:w-auto"
          >
            <span>Review Overdue Loans</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      {/* Business Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {widgets.salesToday && <SummaryCard title="Sales Today" value={formatCurrency(todaySalesTotal)} subtitle={`${todaySales.length} completed sale${todaySales.length === 1 ? '' : 's'}`} icon={TrendingUp} color="emerald" onClick={() => navigate('/sales/history')} />}
        {widgets.activeProducts && <SummaryCard title="Active Products" value={products.length} subtitle={`${lowStockProducts.length} require attention`} icon={Boxes} color="indigo" onClick={() => navigate('/products')} />}
        {widgets.unitsInStock && <SummaryCard title="Units in Stock" value={unitsInStock} subtitle={`Across ${products.length} active product${products.length === 1 ? '' : 's'}`} icon={Package} color="slate" onClick={() => navigate('/inventory')} />}
        {widgets.lowStock && <SummaryCard title="Low Stock" value={lowStockProducts.length} subtitle={lowStockProducts.length ? 'Stock is at or below each product’s alert level' : 'No stock has reached its alert level'} icon={AlertTriangle} color={lowStockProducts.length ? 'rose' : 'emerald'} onClick={() => navigate('/inventory')} />}
        {widgets.refunds && <SummaryCard title="Refunds" value={refundedSales.length} subtitle={pendingSyncCount ? `${pendingSyncCount} record(s) pending backup` : 'All local records saved'} icon={ReceiptText} color="rose" onClick={() => navigate('/sales/history')} />}
      </div>

      {/* Customer and Supplier Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {widgets.customerLoansDue && (
          <SummaryCard
            title="Customer Loans Due"
            value={formatCurrency(totalLoanOutstanding)}
            subtitle={
              overdueLoans.length > 0
                ? `${pendingLoansCount} unpaid (${overdueLoans.length} overdue)`
                : `${pendingLoansCount} unpaid loan record(s)`
            }
            icon={HandCoins}
            color={overdueLoans.length > 0 ? 'rose' : 'amber'}
            onClick={() => navigate('/loans')}
          />
        )}

        {widgets.totalLoansCollected && (
          <SummaryCard
            title="Total Loans Collected"
            value={formatCurrency(totalLoanPaid)}
            subtitle={`Out of ${formatCurrency(totalLoaned)} total loaned`}
            icon={CheckCircle}
            color="emerald"
            onClick={() => navigate('/loans?filter=paid')}
          />
        )}

        {widgets.breadBalanceOwed && (
          <SummaryCard
            title="Bread Supplier Balance Owed"
            value={formatCurrency(totalSupplierOwed)}
            subtitle={`Total cost: ${formatCurrency(totalSupplierCost)}`}
            icon={Truck}
            color="rose"
            onClick={() => navigate('/supplier')}
          />
        )}

        {widgets.breadReceivedToday && (
          <SummaryCard
            title="Bread Received Today"
            value={`${todayBreadCount} loaves`}
            subtitle={`${todaySupplies.length} delivery batch(es) today`}
            icon={Clock}
            color="indigo"
            onClick={() => navigate('/supplier')}
          />
        )}
      </div>

      {/* Attention Queue */}
      {widgets.attentionQueue && (lowStockProducts.length > 0 || overdueLoans.length > 0 || pendingSyncCount > 0) && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base sm:text-lg">Needs attention</CardTitle></CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {lowStockProducts.length > 0 && <button type="button" onClick={() => navigate('/inventory')} className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-left dark:border-amber-900 dark:bg-amber-950/30"><AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" /><div><p className="text-sm font-bold text-slate-900 dark:text-white">{lowStockProducts.length} low-stock items</p><p className="text-xs text-slate-500">Review products before they run out</p></div></button>}
            {overdueLoans.length > 0 && <button type="button" onClick={() => navigate('/loans?filter=overdue')} className="flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-left dark:border-rose-900 dark:bg-rose-950/30"><Clock className="h-5 w-5 shrink-0 text-rose-600" /><div><p className="text-sm font-bold text-slate-900 dark:text-white">{overdueLoans.length} overdue loans</p><p className="text-xs text-slate-500">Follow up with outstanding customers</p></div></button>}
            {pendingSyncCount > 0 && <button type="button" onClick={() => navigate('/sales/history')} className="flex items-center gap-3 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-left dark:border-indigo-900 dark:bg-indigo-950/30"><WifiOff className="h-5 w-5 shrink-0 text-indigo-600" /><div><p className="text-sm font-bold text-slate-900 dark:text-white">{pendingSyncCount} records pending backup</p><p className="text-xs text-slate-500">Save records before clearing this device</p></div></button>}
          </CardContent>
        </Card>
      )}

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">
        {/* Recent Customer Loans Panel */}
        {widgets.recentLoans && (
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-base sm:text-lg flex items-center space-x-2">
                <HandCoins className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span>Recent Customer Loans</span>
              </CardTitle>
              <Button
                variant="link"
                size="sm"
                onClick={() => navigate('/loans')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 p-0 h-auto"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </CardHeader>

            <CardContent className="flex-1">
              {recentLoans.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center italic">No customer loans recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentLoans.map((loan) => {
                    const remaining = (parseFloat(loan.amount) || 0) - (parseFloat(loan.paidAmount) || 0);
                    const isPaid = remaining <= 0;
                    const overdue = isLoanOverdue(loan);

                    return (
                      <div key={loan.id} className="py-3.5 flex items-start sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2">
                            <span className="font-bold text-slate-900 text-sm">{loan.customerName}</span>
                            {loan.phone && <span className="text-xs text-slate-400">({loan.phone})</span>}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Date: {formatDateTime(loan.date)}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 space-y-1">
                          <span className="font-bold text-slate-900 text-sm block">
                            {formatCurrency(loan.amount)}
                          </span>
                          {isPaid ? (
                            <Badge variant="success">Fully Paid</Badge>
                          ) : overdue ? (
                            <Badge variant="destructive" className="font-bold">
                              Overdue ({formatCurrency(remaining)})
                            </Badge>
                          ) : loan.paidAmount > 0 ? (
                            <Badge variant="warning">{`Owes ${formatCurrency(remaining)}`}</Badge>
                          ) : (
                            <Badge variant="destructive">{`Owes ${formatCurrency(remaining)}`}</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Recent Bread Supplier Deliveries Panel */}
        {widgets.recentDeliveries && (
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-base sm:text-lg flex items-center space-x-2">
                <Truck className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                <span>Recent Bread Deliveries</span>
              </CardTitle>
              <Button
                variant="link"
                size="sm"
                onClick={() => navigate('/supplier')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 p-0 h-auto"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </CardHeader>

            <CardContent className="flex-1">
              {recentSupplies.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center italic">No bread deliveries recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentSupplies.map((supply) => {
                    const owed = (parseFloat(supply.totalCost) || 0) - (parseFloat(supply.amountPaid) || 0);
                    const isPaid = owed <= 0;
                    return (
                      <div key={supply.id} className="py-3.5 flex items-start sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{supply.supplierName}</span>
                            <Badge variant="info">
                              {supply.quantity} loaves
                            </Badge>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Delivered: {formatDateTime(supply.date)}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 space-y-1">
                          <span className="font-bold text-slate-900 text-sm block">
                            {formatCurrency(supply.totalCost)}
                          </span>
                          {isPaid ? (
                            <Badge variant="success">Paid in Full</Badge>
                          ) : (
                            <Badge variant="warning">{`Balance: ${formatCurrency(owed)}`}</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
