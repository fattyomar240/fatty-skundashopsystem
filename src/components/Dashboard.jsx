// import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HandCoins, Truck, PlusCircle, CheckCircle, Clock, ArrowRight, Download, AlertTriangle, Bell } from 'lucide-react';
import SummaryCard from './SummaryCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDateTime, isLoanOverdue } from '../utils/formatters';

export default function Dashboard({
  loans,
  supplies,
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

  // Recent 5 loans & supplies
  const recentLoans = [...loans].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const recentSupplies = [...supplies].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const showOverdueBanner = (settings?.showOverdueAlert ?? true) && overdueLoans.length > 0;

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 border border-slate-800">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3 md:justify-start">
            <span className="inline-block rounded-full border border-amber-400/20 bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              Shop Overview &amp; Metrics
            </span>
            {(settings?.overdueNotifications ?? true) && <button
              type="button"
              onClick={() => navigate('/loans?filter=overdue')}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white shadow-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label={`${overdueLoans.length} overdue loan notifications`}
              title="View overdue loan notifications"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {overdueLoans.length > 0 && (
                <span className="absolute -right-1 -top-1 flex min-w-[19px] h-[19px] items-center justify-center rounded-full border-2 border-slate-900 bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
                  {overdueLoans.length > 99 ? '99+' : overdueLoans.length}
                </span>
              )}
            </button>}
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Welcome to {shopName} System
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            Track unpaid customer loans, repayments, and daily bread supplier deliveries effortlessly.
          </p>
        </div>
        <div className="grid w-full gap-4 md:w-auto md:grid-cols-2">
          <Button
            onClick={() => navigate('/loans?action=new')}
            variant="amber"
            size="lg"
            className="h-14 justify-center gap-2 px-7 text-base sm:text-lg"
          >
            <PlusCircle className="shrink-0" style={{ width: 22, height: 22 }} strokeWidth={2.2} />
            <span>New Customer Loan</span>
          </Button>
          <Button
            onClick={() => navigate('/supplier?action=new')}
            variant="indigo"
            size="lg"
            className="h-14 justify-center gap-3 px-7 text-base sm:text-lg"
          >
            <Truck className="shrink-0" style={{ width: 22, height: 22 }} strokeWidth={2} />
            <span>Record Bread Delivery</span>
          </Button>
          <button
            onClick={onOpenExportImport}
            className="flex h-14 items-center justify-center gap-3 rounded-xl border border-white/30 bg-transparent px-7 text-base font-semibold text-white shadow-sm transition-all hover:border-white/50 hover:bg-white/10 active:scale-[0.98] sm:w-fit sm:text-lg md:col-span-2"
          >
            <Download className="shrink-0" style={{ width: 22, height: 22 }} strokeWidth={2} />
            <span>Download Records</span>
          </button>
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

      {/* Metric Cards Grid */}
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
