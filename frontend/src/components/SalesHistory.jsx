import React, { useMemo, useState } from 'react';
import { CalendarDays, Printer, ReceiptText, RotateCcw, Search } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { formatCurrency } from '../utils/formatters';
import { toast } from 'sonner';

export default function SalesHistory({ sales, onRefund, settings }) {
  const [query, setQuery] = useState('');
  const [payment, setPayment] = useState('All');
  const [date, setDate] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => sales.filter((sale) => {
    const matchesQuery = `${sale.id} ${sale.items.map((item) => item.name).join(' ')}`.toLowerCase().includes(query.toLowerCase());
    const matchesPayment = payment === 'All' || sale.paymentMethod === payment;
    const matchesDate = !date || sale.createdAt.slice(0, 10) === date;
    return matchesQuery && matchesPayment && matchesDate;
  }), [sales, query, payment, date]);

  const refund = (sale) => {
    if (sale.status === 'Refunded') return;
    if (!window.confirm(`Refund sale ${sale.receiptNumber || sale.id}? Stock will be restored.`)) return;
    if (!onRefund(sale.id)) return;
    setSelected(null);
    toast.success('Sale refunded', { description: 'The refund was recorded and stock restored.' });
  };

  return <div className="space-y-6">
    <div><p className="text-sm font-bold text-amber-600">SALES</p><h1 className="mt-1 text-2xl font-bold dark:text-white">Sales History</h1><p className="mt-1 text-sm text-slate-500">Review transactions recorded on this device, even while offline.</p></div>
    <Card>
      <CardHeader><CardTitle>Transactions</CardTitle><CardDescription>{filtered.length} sale records shown</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_150px_170px]">
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search receipt or product" className="w-full rounded-xl border py-2.5 pl-9 pr-3 dark:border-slate-700 dark:bg-slate-950" /></div>
          <select value={payment} onChange={(e) => setPayment(e.target.value)} className="rounded-xl border px-3 py-2.5 dark:border-slate-700 dark:bg-slate-950"><option>All</option><option>Cash</option><option>Card</option><option>Mobile</option></select>
          <div className="relative"><CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border py-2.5 pl-9 pr-3 dark:border-slate-700 dark:bg-slate-950" /></div>
        </div>
        <div className="space-y-2">
          {filtered.map((sale) => <button key={sale.id} type="button" onClick={() => setSelected(sale)} className="grid w-full items-center gap-3 rounded-xl border p-4 text-left hover:border-indigo-300 dark:border-slate-700 sm:grid-cols-[1fr_130px_110px_100px]">
            <div><p className="font-bold">{sale.receiptNumber || sale.id}</p><p className="mt-1 text-xs text-slate-500">{new Date(sale.createdAt).toLocaleString()} · {sale.items.length} item{sale.items.length === 1 ? '' : 's'}{sale.cashierName ? ` · ${sale.cashierName}` : ''}</p></div>
            <p className="text-sm font-semibold">{sale.paymentMethod}</p>
            <p className="font-extrabold">{formatCurrency(sale.status === 'Refunded' ? 0 : sale.total)}</p>
            <div className="flex justify-end"><Badge className={sale.status === 'Refunded' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}>{sale.status || 'Completed'}</Badge></div>
          </button>)}
          {!filtered.length && <p className="py-12 text-center text-sm text-slate-500">No sales match these filters.</p>}
        </div>
      </CardContent>
    </Card>
    {selected && <Card>
      <CardHeader><div className="flex items-start justify-between gap-3"><div><CardTitle className="flex items-center gap-2"><ReceiptText className="h-5 w-5" />Receipt</CardTitle><CardDescription>{selected.receiptNumber || selected.id}</CardDescription></div><Button type="button" variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print</Button></div></CardHeader>
      <CardContent>
        <div className="mx-auto max-w-md rounded-xl border bg-white p-5 text-slate-900 print:shadow-none">
          <div className="text-center"><p className="text-lg font-extrabold">{settings?.shopName || 'Shop'}</p><p className="text-xs text-slate-500">{new Date(selected.createdAt).toLocaleString()}</p><p className="mt-1 text-xs">Receipt: {selected.receiptNumber || selected.id}</p>{selected.cashierName && <p className="mt-1 text-xs">Served by: {selected.cashierName}</p>}</div>
          <div className="my-4 border-t border-dashed" />
          {selected.items.map((item) => <div key={item.id} className="flex justify-between gap-3 py-1 text-sm"><span>{item.quantity} × {item.name}</span><span className="font-semibold">{formatCurrency(Number(item.sellingPrice) * item.quantity)}</span></div>)}
          <div className="my-4 border-t border-dashed" />
          <div className="flex justify-between font-extrabold"><span>Total</span><span>{formatCurrency(selected.total)}</span></div>
          {selected.paymentMethod === 'Cash' && selected.amountTendered != null && (
            <div className="mt-2 space-y-1 text-xs text-slate-600">
              <div className="flex justify-between"><span>Cash received</span><span>{formatCurrency(selected.amountTendered)}</span></div>
              <div className="flex justify-between"><span>Change</span><span>{formatCurrency(selected.changeDue || 0)}</span></div>
            </div>
          )}
          <p className="mt-2 text-right text-xs text-slate-500">Paid by {selected.paymentMethod}</p>
        </div>
        {selected.status !== 'Refunded' && <div className="mt-4 flex justify-end"><Button type="button" variant="destructive" onClick={() => refund(selected)}><RotateCcw className="mr-2 h-4 w-4" />Refund sale</Button></div>}
      </CardContent>
    </Card>}
  </div>;
}
