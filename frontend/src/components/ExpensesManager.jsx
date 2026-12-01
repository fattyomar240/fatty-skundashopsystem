import React, { useMemo, useState } from 'react';
import { CircleDollarSign, Plus, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { formatCurrency } from '../utils/formatters';
import { toast } from 'sonner';

const emptyExpense = { title: '', category: 'Other', amount: '', date: new Date().toISOString().slice(0, 10), note: '' };

export default function ExpensesManager({ expenses = [], onSaveExpenses, sales = [], products = [] }) {
  const [form, setForm] = useState(emptyExpense);
  const [filter, setFilter] = useState('');

  const completedSales = sales.filter((sale) => sale.status !== 'Refunded');
  const revenue = completedSales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const productCosts = completedSales.reduce((sum, sale) => sum + (sale.items || []).reduce((itemSum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    const cost = Number(item.costPrice ?? product?.costPrice) || 0;
    return itemSum + (cost * (Number(item.quantity) || 0));
  }, 0), 0);
  const expenseTotal = expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
  const grossProfit = revenue - productCosts;
  const netProfit = grossProfit - expenseTotal;

  const filteredExpenses = useMemo(() => expenses.filter((expense) =>
    `${expense.title} ${expense.category} ${expense.note || ''}`.toLowerCase().includes(filter.toLowerCase())
  ), [expenses, filter]);

  const addExpense = (event) => {
    event.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0 || !form.date) {
      toast.error('Enter an expense title, amount and date');
      return;
    }
    const expense = {
      id: `expense-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      note: form.note.trim(),
      createdAt: new Date().toISOString(),
    };
    if (!onSaveExpenses([expense, ...expenses])) return;
    setForm(emptyExpense);
    toast.success('Expense added');
  };

  const removeExpense = (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    onSaveExpenses(expenses.filter((expense) => expense.id !== expenseId));
    toast.success('Expense deleted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Expenses & Profit</h1>
        <p className="mt-1 text-sm text-slate-500">Track shop expenses and calculate profit from completed sales.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Summary title="Sales revenue" value={formatCurrency(revenue)} icon={CircleDollarSign} color="text-indigo-600 bg-indigo-50" />
        <Summary title="Product cost" value={formatCurrency(productCosts)} icon={TrendingDown} color="text-slate-700 bg-slate-100" />
        <Summary title="Other expenses" value={formatCurrency(expenseTotal)} icon={TrendingDown} color="text-rose-600 bg-rose-50" />
        <Summary title="Net profit" value={formatCurrency(netProfit)} icon={TrendingUp} color={netProfit >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'} />
      </div>

      <Card>
        <CardHeader><CardTitle>Add expense</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={addExpense} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-xs font-bold text-slate-600 lg:col-span-2">Expense name<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Electricity bill" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"><option>Rent</option><option>Utilities</option><option>Transport</option><option>Salaries</option><option>Supplies</option><option>Maintenance</option><option>Marketing</option><option>Other</option></select></label>
            <label className="text-xs font-bold text-slate-600">Amount<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0.00" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600">Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600 sm:col-span-2 lg:col-span-4">Note<input value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Optional details" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <div className="flex items-end"><Button type="submit" className="w-full"><Plus className="mr-2 h-4 w-4" />Add expense</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><CardTitle>Expense history</CardTitle><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search expenses" className="h-10 rounded-lg border px-3 text-sm dark:border-slate-700 dark:bg-slate-950" /></div></CardHeader>
        <CardContent className="p-0 sm:px-6">
          {filteredExpenses.map((expense) => (
            <div key={expense.id} className="flex items-center justify-between gap-3 border-b px-3 py-4 last:border-0 dark:border-slate-800">
              <div className="min-w-0"><p className="truncate font-bold">{expense.title}</p><p className="mt-0.5 text-xs text-slate-500">{expense.category} · {expense.date} · {expense.note || 'No note'}</p></div>
              <div className="flex items-center gap-3"><p className="font-extrabold text-rose-600">-{formatCurrency(expense.amount)}</p><Button type="button" size="sm" variant="outline" onClick={() => removeExpense(expense.id)} aria-label={`Delete ${expense.title}`}><Trash2 className="h-4 w-4" /></Button></div>
            </div>
          ))}
          {!filteredExpenses.length && <p className="py-10 text-center text-sm text-slate-500">No expenses recorded.</p>}
        </CardContent>
      </Card>
      <p className="text-xs text-slate-500">Net profit = completed sales revenue − sold product costs − other shop expenses. Refunded sales are excluded.</p>
    </div>
  );
}

function Summary({ title, value, icon: Icon, color }) {
  return (
    <Card className="p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase text-slate-500">{title}</p><p className="mt-1 text-xl font-extrabold">{value}</p></div><div className={`rounded-xl p-3 ${color}`}><Icon className="h-5 w-5" /></div></div></Card>
  );
}
