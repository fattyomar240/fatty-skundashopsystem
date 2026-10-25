import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CircleDollarSign,
  Download,
  HandCoins,
  Printer,
  TrendingUp,
  Truck,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, isLoanOverdue } from '../utils/formatters';

const toDateInputValue = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDateKey = (value) => {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return toDateInputValue(date);
};

const getMonthKey = (value) => {
  const dateKey = getDateKey(value);
  return dateKey ? dateKey.slice(0, 7) : null;
};

const isWithinRange = (value, from, to) => {
  const dateKey = getDateKey(value);
  return Boolean(dateKey && (!from || dateKey >= from) && (!to || dateKey <= to));
};

const getMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleString('en-US', {
    month: 'short',
    year: '2-digit',
  });
};

const buildMonthlySummary = (loans, supplies, from, to) => {
  const now = new Date();
  const startDate = from ? new Date(`${from}T00:00:00`) : new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const endDate = to ? new Date(`${to}T00:00:00`) : now;
  const startMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  const monthCount = Math.max(
    1,
    (endMonth.getFullYear() - startMonth.getFullYear()) * 12 +
      endMonth.getMonth() -
      startMonth.getMonth() +
      1
  );
  const visibleMonthCount = Math.min(monthCount, 12);
  const firstVisibleMonth = new Date(
    endMonth.getFullYear(),
    endMonth.getMonth() - visibleMonthCount + 1,
    1
  );

  const months = Array.from({ length: visibleMonthCount }, (_, index) => {
    const date = new Date(firstVisibleMonth.getFullYear(), firstVisibleMonth.getMonth() + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: getMonthLabel(key),
      collections: 0,
      supplierPayments: 0,
    };
  });
  const lookup = Object.fromEntries(months.map((month) => [month.key, month]));

  loans.forEach((loan) => {
    const payments = Array.isArray(loan.payments) ? loan.payments : [];
    if (payments.length) {
      payments.forEach((payment) => {
        if (!isWithinRange(payment.date, from, to)) return;
        const paymentMonth = lookup[getMonthKey(payment.date)];
        if (paymentMonth) paymentMonth.collections += Number(payment.amount) || 0;
      });
      return;
    }

    if (!isWithinRange(loan.date, from, to)) return;
    const month = lookup[getMonthKey(loan.date)];
    if (month) month.collections += Number(loan.paidAmount) || 0;
  });

  supplies.forEach((supply) => {
    if (!isWithinRange(supply.date, from, to)) return;
    const month = lookup[getMonthKey(supply.date)];
    if (month) month.supplierPayments += Number(supply.amountPaid) || 0;
  });

  return months;
};

const escapeCsv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;

const downloadCsv = (rows) => {
  const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `shop-financial-report-${toDateInputValue(new Date())}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const getPeriodDates = (period) => {
  const today = new Date();
  const to = toDateInputValue(today);
  const fromDate = new Date(today);

  if (period === '30d') fromDate.setDate(fromDate.getDate() - 29);
  if (period === '90d') fromDate.setDate(fromDate.getDate() - 89);
  if (period === '6m') fromDate.setMonth(fromDate.getMonth() - 5, 1);
  if (period === 'all') return { from: '', to: '' };

  return { from: toDateInputValue(fromDate), to };
};

export default function ReportsPage({ loans = [], supplies = [] }) {
  const [period, setPeriod] = useState('6m');
  const [dateRange, setDateRange] = useState(() => getPeriodDates('6m'));
  const [dateError, setDateError] = useState('');

  const setPreset = (nextPeriod) => {
    setPeriod(nextPeriod);
    setDateRange(getPeriodDates(nextPeriod));
    setDateError('');
  };

  const updateDateRange = (field, value) => {
    const updatedRange = { ...dateRange, [field]: value };
    setDateRange(updatedRange);
    setPeriod('custom');
    setDateError(
      updatedRange.from && updatedRange.to && updatedRange.from > updatedRange.to
        ? 'Start date must be on or before the end date.'
        : ''
    );
  };

  const report = useMemo(() => {
    const periodLoans = loans.filter((loan) => isWithinRange(loan.date, dateRange.from, dateRange.to));
    const periodSupplies = supplies.filter((supply) =>
      isWithinRange(supply.date, dateRange.from, dateRange.to)
    );

    const collections = loans.reduce((total, loan) => {
      const payments = Array.isArray(loan.payments) ? loan.payments : [];
      if (payments.length) {
        return total + payments.reduce(
          (sum, payment) =>
            sum + (isWithinRange(payment.date, dateRange.from, dateRange.to) ? Number(payment.amount) || 0 : 0),
          0
        );
      }

      return total + (isWithinRange(loan.date, dateRange.from, dateRange.to) ? Number(loan.paidAmount) || 0 : 0);
    }, 0);

    const loansIssued = periodLoans.reduce((total, loan) => total + (Number(loan.amount) || 0), 0);
    const supplierCost = periodSupplies.reduce(
      (total, supply) => total + (Number(supply.totalCost) || 0),
      0
    );
    const supplierPaid = periodSupplies.reduce(
      (total, supply) => total + (Number(supply.amountPaid) || 0),
      0
    );
    const totalLoaned = loans.reduce((total, loan) => total + (Number(loan.amount) || 0), 0);
    const totalLoanPaid = loans.reduce((total, loan) => total + (Number(loan.paidAmount) || 0), 0);
    const totalSupplierCost = supplies.reduce(
      (total, supply) => total + (Number(supply.totalCost) || 0),
      0
    );
    const totalSupplierPaid = supplies.reduce(
      (total, supply) => total + (Number(supply.amountPaid) || 0),
      0
    );
    const overdueLoans = loans.filter(isLoanOverdue);
    const overdueAmount = overdueLoans.reduce(
      (total, loan) => total + ((Number(loan.amount) || 0) - (Number(loan.paidAmount) || 0)),
      0
    );

    const paymentStatus = [
      {
        label: 'Pending',
        count: loans.filter((loan) => loan.status === 'Pending').length,
        amount: loans
          .filter((loan) => loan.status === 'Pending')
          .reduce((total, loan) => total + ((Number(loan.amount) || 0) - (Number(loan.paidAmount) || 0)), 0),
      },
      {
        label: 'Partially Paid',
        count: loans.filter((loan) => loan.status === 'Partially Paid').length,
        amount: loans
          .filter((loan) => loan.status === 'Partially Paid')
          .reduce((total, loan) => total + ((Number(loan.amount) || 0) - (Number(loan.paidAmount) || 0)), 0),
      },
      {
        label: 'Fully Paid',
        count: loans.filter((loan) => loan.status === 'Fully Paid').length,
        amount: loans
          .filter((loan) => loan.status === 'Fully Paid')
          .reduce((total, loan) => total + (Number(loan.paidAmount) || 0), 0),
      },
    ];
    const supplierStatus = [
      {
        label: 'Paid',
        amount: supplies
          .filter((supply) => supply.status === 'Paid')
          .reduce((total, supply) => total + (Number(supply.totalCost) || 0), 0),
      },
      {
        label: 'Credit',
        amount: supplies
          .filter((supply) => supply.status === 'Credit')
          .reduce(
            (total, supply) =>
              total + ((Number(supply.totalCost) || 0) - (Number(supply.amountPaid) || 0)),
            0
          ),
      },
    ];

    return {
      periodLoans,
      periodSupplies,
      collections,
      loansIssued,
      supplierCost,
      supplierPaid,
      totalLoaned,
      totalLoanPaid,
      totalLoanOutstanding: totalLoaned - totalLoanPaid,
      totalSupplierCost,
      totalSupplierPaid,
      totalSupplierOwed: totalSupplierCost - totalSupplierPaid,
      overdueLoans,
      overdueAmount,
      paymentStatus,
      supplierStatus,
      netCashFlow: collections - supplierPaid,
    };
  }, [dateRange, loans, supplies]);

  const monthlySummary = useMemo(
    () => buildMonthlySummary(loans, supplies, dateRange.from, dateRange.to),
    [dateRange, loans, supplies]
  );
  const maxFlow = Math.max(
    ...monthlySummary.flatMap((month) => [month.collections, month.supplierPayments]),
    1
  );

  const handleExport = () => {
    const rows = [
      ['Financial report', 'Omar Shop Management'],
      ['Period', dateRange.from || 'Start', dateRange.to || 'Today'],
      [],
      ['Metric', 'Amount (GMD)'],
      ['Loans issued in period', report.loansIssued.toFixed(2)],
      ['Customer collections in period', report.collections.toFixed(2)],
      ['Supplier deliveries in period', report.supplierCost.toFixed(2)],
      ['Supplier payments recorded in period', report.supplierPaid.toFixed(2)],
      ['Net cash flow in period', report.netCashFlow.toFixed(2)],
      ['All-time customer balance outstanding', report.totalLoanOutstanding.toFixed(2)],
      ['All-time supplier balance owed', report.totalSupplierOwed.toFixed(2)],
      ['All-time overdue customer balance', report.overdueAmount.toFixed(2)],
      [],
      ['Monthly cash flow', 'Customer collections', 'Supplier payments'],
      ...monthlySummary.map((month) => [
        month.label,
        month.collections.toFixed(2),
        month.supplierPayments.toFixed(2),
      ]),
    ];
    downloadCsv(rows);
  };

  const metricCards = [
    {
      title: 'Customer Collections',
      value: formatCurrency(report.collections),
      subtitle: 'Received during this period',
      tint: 'emerald',
      icon: CircleDollarSign,
    },
    {
      title: 'Loans Issued',
      value: formatCurrency(report.loansIssued),
      subtitle: `${report.periodLoans.length} loan(s) recorded in period`,
      tint: 'amber',
      icon: HandCoins,
    },
    {
      title: 'Supplier Payments',
      value: formatCurrency(report.supplierPaid),
      subtitle: 'Recorded against deliveries in period',
      tint: 'rose',
      icon: Truck,
    },
    {
      title: 'Net Cash Flow',
      value: formatCurrency(report.netCashFlow),
      subtitle: 'Collections less supplier payments',
      tint: 'slate',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6 text-slate-900 dark:text-slate-100">
      <div className="rounded-[28px] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 text-white shadow-[0_25px_60px_-25px_rgba(15,23,42,0.9)] print:hidden">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-indigo-100">
              <BarChart3 className="h-3.5 w-3.5" />
              Financial Reports
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">Shop performance overview</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Review period activity alongside current outstanding balances and overdue debt.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleExport} className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => window.print()} className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white">
              <Printer className="mr-2 h-4 w-4" />
              Print / PDF
            </Button>
          </div>
        </div>
      </div>

      <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 print:hidden">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Report period
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choose report period">
                {[
                  ['30d', '30 days'],
                  ['90d', '90 days'],
                  ['6m', '6 months'],
                  ['all', 'All time'],
                ].map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    variant={period === value ? 'default' : 'outline'}
                    aria-pressed={period === value}
                    onClick={() => setPreset(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:w-[430px]">
              <label className="space-y-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                From
                <input
                  type="date"
                  value={dateRange.from}
                  max={dateRange.to || undefined}
                  onChange={(event) => updateDateRange('from', event.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                To
                <input
                  type="date"
                  value={dateRange.to}
                  min={dateRange.from || undefined}
                  onChange={(event) => updateDateRange('to', event.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
            </div>
          </div>
          {dateError && <p role="alert" className="mt-3 text-xs font-medium text-rose-600">{dateError}</p>}
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Period totals use loan and delivery dates. Repayments use their recorded payment dates; supplier payments are associated with delivery dates because payment dates are not stored.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map(({ title, value, subtitle, tint, icon: Icon }) => (
          <Card key={title} className="border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{title}</p>
                  <p className="mt-2 break-words text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">{value}</p>
                </div>
                <div className={[
                  'flex h-11 w-11 items-center justify-center rounded-xl border',
                  tint === 'emerald' && 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
                  tint === 'amber' && 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
                  tint === 'rose' && 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300',
                  tint === 'slate' && 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
                ].join(' ')}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2 text-lg text-slate-900 dark:text-slate-100">
                <Wallet className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                Monthly cash flow
              </CardTitle>
              <div className="flex gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />Collections</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />Supplier payments</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex h-56 items-end gap-2 border-b border-slate-200 px-1 pb-2 dark:border-slate-700 sm:gap-4" role="img" aria-label="Monthly customer collections and supplier payments">
              {monthlySummary.map((month) => (
                <div key={month.key} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div className="flex h-[calc(100%-1.5rem)] items-end justify-center gap-1 sm:gap-2">
                    {[
                      { label: 'Collections', value: month.collections, color: 'bg-emerald-500' },
                      { label: 'Supplier payments', value: month.supplierPayments, color: 'bg-rose-500' },
                    ].map((bar) => (
                      <div
                        key={bar.label}
                        className={`w-3 rounded-t-md sm:w-5 ${bar.color} ${bar.value === 0 ? 'min-h-0' : 'min-h-1'}`}
                        style={{ height: `${bar.value ? Math.max((bar.value / maxFlow) * 100, 2) : 0}%` }}
                        title={`${month.label} ${bar.label}: ${formatCurrency(bar.value)}`}
                      />
                    ))}
                  </div>
                  <span className="mt-2 truncate text-center text-[10px] font-semibold text-slate-500 dark:text-slate-400">{month.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                <p className="text-emerald-700 dark:text-emerald-300">Collections</p>
                <p className="mt-1 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(report.collections)}</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
                <p className="text-rose-700 dark:text-rose-300">Supplier payments</p>
                <p className="mt-1 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(report.supplierPaid)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-slate-900 dark:text-slate-100">
              <ArrowUpRight className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              Current customer balances
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.paymentStatus.map((status) => (
              <div key={status.label} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-2">
                  <Badge variant={status.label === 'Fully Paid' ? 'success' : status.label === 'Partially Paid' ? 'warning' : 'destructive'}>
                    {status.label}
                  </Badge>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{status.count} record(s)</span>
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{formatCurrency(status.amount)}</span>
              </div>
            ))}
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-950/40">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                <ArrowDownRight className="h-4 w-4" />
                Overdue balance · {report.overdueLoans.length} loan(s)
              </div>
              <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">{formatCurrency(report.overdueAmount)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-slate-900 dark:text-slate-100">
              <Truck className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              Current supplier balances
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.supplierStatus.map((status) => (
              <div key={status.label} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800">
                <Badge variant={status.label === 'Paid' ? 'success' : 'warning'}>{status.label}</Badge>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{formatCurrency(status.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-slate-900 dark:text-slate-100">
              <BarChart3 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              All-time business position
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              ['Total loans issued', report.totalLoaned],
              ['Customer balance outstanding', report.totalLoanOutstanding],
              ['Total supplier cost', report.totalSupplierCost],
              ['Supplier balance owed', report.totalSupplierOwed],
              ['All-time customer collections', report.totalLoanPaid],
              ['All-time supplier payments', report.totalSupplierPaid],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                <span className="text-sm text-slate-600 dark:text-slate-300">{label}</span>
                <span className="text-right font-bold text-slate-900 dark:text-slate-100">{formatCurrency(value)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 print:hidden">
        Outstanding customer and supplier balances show the current all-time position, regardless of the selected report period.
      </p>
    </div>
  );
}
