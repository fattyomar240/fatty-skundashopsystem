import React, { useMemo, useState } from 'react';
import { BarChart3, Download, ReceiptText, RotateCcw, TrendingUp, Wallet } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { downloadFile } from '../utils/exportRecords';

const today = () => new Date().toISOString().slice(0, 10);

export default function SalesReports({ sales, settings }) {
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());

  const reportSales = useMemo(() => sales.filter((sale) => {
    const day = sale.createdAt?.slice(0, 10);
    return (!from || !day || day >= from) && (!to || !day || day <= to);
  }), [sales, from, to]);

  const completed = reportSales.filter((sale) => sale.status !== 'Refunded');
  const refunded = reportSales.filter((sale) => sale.status === 'Refunded');
  const revenue = completed.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const refundTotal = refunded.reduce((sum, sale) => sum + Number(sale.total || 0), 0);

  const paymentTotals = ['Cash', 'Card', 'Mobile'].map((method) => ({
    method,
    total: completed.filter((sale) => sale.paymentMethod === method).reduce((sum, sale) => sum + Number(sale.total || 0), 0),
  }));

  const products = useMemo(() => {
    const totals = {};
    completed.forEach((sale) => sale.items?.forEach((item) => {
      totals[item.id] ||= { name: item.name, quantity: 0, revenue: 0 };
      totals[item.id].quantity += Number(item.quantity || 0);
      totals[item.id].revenue += Number(item.sellingPrice || 0) * Number(item.quantity || 0);
    }));
    return Object.values(totals).sort((a, b) => b.revenue - a.revenue);
  }, [completed]);

  const exportCsv = () => {
    const rows = reportSales.map((sale) => [sale.receiptNumber || sale.id, sale.createdAt, sale.paymentMethod, sale.status || 'Completed', sale.total, sale.items?.map((item) => `${item.quantity}x ${item.name}`).join(' | ') || '']);
    const csv = ['Receipt,Date,Payment Method,Status,Total,Items', ...rows.map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    downloadFile(`sales-report-${from}-${to}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
  };

  const cards = [
    { label: 'Net sales', value: `GMD ${revenue.toFixed(2)}`, icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' },
    { label: 'Completed sales', value: completed.length, icon: ReceiptText, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40' },
    { label: 'Refunded', value: `GMD ${refundTotal.toFixed(2)}`, icon: RotateCcw, color: 'text-red-600 bg-red-50 dark:bg-red-950/40' },
    { label: 'Average sale', value: `GMD ${(completed.length ? revenue / completed.length : 0).toFixed(2)}`, icon: Wallet, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40' },
  ];

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold text-amber-600">ANALYTICS</p><h1 className="mt-1 text-2xl font-bold dark:text-white">Sales Report</h1><p className="mt-1 text-sm text-slate-500">Offline sales performance for {settings?.shopName || 'your shop'}.</p></div><Button type="button" variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />Export CSV</Button></div>
    <Card><CardContent className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-[170px_170px_1fr]"><label className="text-xs font-bold uppercase text-slate-500">From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><label className="text-xs font-bold uppercase text-slate-500">To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><div className="flex items-end"><p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-slate-950">{reportSales.length} transactions in selected period</p></div></CardContent></Card>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon, color }) => <Card key={label}><CardContent className="flex items-center gap-4 pt-6"><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></div><div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-xl font-extrabold">{value}</p></div></CardContent></Card>)}</div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5 text-indigo-600" />Payment methods</CardTitle></CardHeader><CardContent className="space-y-4">{paymentTotals.map(({ method, total }) => { const maximum = Math.max(...paymentTotals.map((item) => item.total), 1); return <div key={method}><div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold">{method}</span><span className="font-bold">GMD {total.toFixed(2)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${(total / maximum) * 100}%` }} /></div></div>; })}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-indigo-600" />Top products</CardTitle><CardDescription>Ranked by completed sales value</CardDescription></CardHeader><CardContent className="space-y-2">{products.slice(0, 8).map((product, index) => <div key={product.name} className="flex items-center justify-between rounded-xl border px-3 py-2.5 dark:border-slate-700"><div className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-bold dark:bg-slate-800">{index + 1}</span><div><p className="text-sm font-bold">{product.name}</p><p className="text-xs text-slate-500">{product.quantity} sold</p></div></div><p className="text-sm font-bold">GMD {product.revenue.toFixed(2)}</p></div>)}{!products.length && <p className="py-10 text-center text-sm text-slate-500">No completed sales in this period.</p>}</CardContent></Card>
    </div>
  </div>;
}
