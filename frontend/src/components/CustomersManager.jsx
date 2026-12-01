import React, { useMemo, useState } from 'react';
import { Users, Search, Phone, HandCoins, CircleDollarSign, CheckCircle2, Clock3, AlertTriangle, History, Plus, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate, formatDateTime, isLoanOverdue } from '../utils/formatters';
import { openWhatsAppDebtReminder } from '@/utils/whatsapp';
import Modal from './Modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const customerKey = (loan) => {
  const phone = (loan.phone || '').trim().replace(/\s+/g, '');
  return phone || (loan.customerName || '').trim().toLowerCase();
};

export default function CustomersManager({ loans = [], customers: savedCustomers = [], onSaveCustomers }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [creditLimit, setCreditLimit] = useState('0');

  const customers = useMemo(() => {
    const grouped = new Map();

    loans.forEach((loan) => {
      const key = customerKey(loan);
      if (!key) return;
      const current = grouped.get(key) || {
        key,
        name: loan.customerName || 'Unknown customer',
        phone: loan.phone || '',
        loans: [],
      };
      current.loans.push(loan);
      if (!current.phone && loan.phone) current.phone = loan.phone;
      grouped.set(key, current);
    });

    return [...grouped.values()].map((customer) => {
      const loansTotal = customer.loans.reduce((sum, loan) => sum + (parseFloat(loan.amount) || 0), 0);
      const paidTotal = customer.loans.reduce((sum, loan) => sum + (parseFloat(loan.paidAmount) || 0), 0);
      const outstanding = loansTotal - paidTotal;
      const overdue = customer.loans.some(isLoanOverdue);
      const latestLoan = [...customer.loans].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
      return { ...customer, loansTotal, paidTotal, outstanding, overdue, latestLoan };
    });
  }, [loans]);

  const filteredCustomers = customers.filter((customer) => {
    const term = searchTerm.trim().toLowerCase();
    return !term || customer.name.toLowerCase().includes(term) || customer.phone.toLower().includes(term);
  }).sort((a, b) => b.outstanding - a.outstanding || a.name.localeCompare(b.name));

  const selectedCustomer = selectedKey ? customers.find((customer) => customer.key === selectedKey) : null;

  const openAddCustomer = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setCustomerNotes('');
    setCreditLimit('0');
    setIsAddOpen(true);
  };

  const handleAddCustomer = (event) => {
    event.preventDefault();
    const name = customerName.trim();
    const phone = customerPhone.trim();
    const limit = Number(creditLimit);
    if (!name) return;
    if (!Number.isFinite(limit) || limit < 0) return;
    if (phone && savedCustomers.some((customer) => (
      String(customer.phone || '').replace(/\s+/g, '') === phone.replace(/\s+/g, '')
    ))) return;

    const now = new Date().toISOString();
    const next = [
      ...savedCustomers,
      {
        id: `customer-${Date.now()}`,
        name,
        phone,
        address: customerAddress.trim(),
        creditLimit: limit,
        notes: customerNotes.trim(),
        createdAt: now,
        updatedAt: now,
      },
    ];
    if (onSaveCustomers?.(next)) setIsAddOpen(false);
  };

  const deleteManualCustomer = (customer) => {
    if (!window.confirm(`Delete ${customer.name}?`)) return;
    const linkedLoan = loans.some((loan) => (
      (customer.phone && loan.phone && loan.phone.replace(/\s+/g, '') === customer.phone.replace(/\s+/g, ''))
      || (!customer.phone && String(loan.customerName || '').trim().toLowerCase() === customer.name.trim().toLowerCase())
    ));
    if (linkedLoan) {
      window.alert('This customer cannot be deleted while loan history exists.');
      return;
    }
    onSaveCustomers?.(savedCustomers.filter((item) => item.id !== customer.id));
  };

  return (
    <div className="space-y-5 sm:space-y-8">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl sm:rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-slate-800">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold">Customers</h1>
              <p className="mt-1 text-sm text-slate-300">View customer balances, loan history, and repayment activity in one place.</p>
            </div>
          </div>
          <Button type="button" onClick={openAddCustomer} className="shrink-0 bg-white text-slate-900 hover:bg-slate-100">
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Add customer</span>
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by customer name or phone number"
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {savedCustomers.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Customer directory</h2>
            <span className="text-xs text-slate-500">{savedCustomers.length} profile{savedCustomers.length === 1 ? '' : 's'}</span>
          </div>
          <div className="divide-y divide-slate-100">
            {savedCustomers
              .filter((customer) => {
                const term = searchTerm.trim().toLowerCase();
                return !term || customer.name.toLowerCase().includes(term) || String(customer.phone || '').toLowerCase().includes(term);
              })
              .map((customer) => (
                <div key={customer.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{customer.name}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{customer.phone || 'No phone'} · Credit limit {formatCurrency(customer.creditLimit || 0)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteManualCustomer(customer)}
                    className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete customer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {filteredCustomers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          <Users className="mx-auto mb-3 h-8 w-8 text-slate-300" />
          <p className="font-semibold text-slate-700">No customers found</p>
          <p className="mt-1 text-sm">{searchTerm ? 'Try a different search.' : 'Customer profiles are created from loan records.'}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCustomers.map((customer) => (
            <button
              key={customer.key}
              type="button"
              onClick={() => setSelectedKey(customer.key)}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-slate-900">{customer.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <Phone className="h-3.5 w-3.5" />
                    <span className="truncate">{customer.phone || 'No phone number'}</span>
                  </p>
                </div>
                {customer.overdue ? (
                  <Badge variant="destructive"><AlertTriangle className="mr-1 h-3 w-3" />Overdue</Badge>
                ) : customer.outstanding > 0 ? (
                  <Badge variant="warning">Active</Badge>
                ) : (
                  <Badge variant="success">Settled</Badge>
                )}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Outstanding</p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">{formatCurrency(customer.outstanding)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-slate-500">Total paid</p>
                  <p className="mt-1 text-lg font-bold text-emerald-600">{formatCurrency(customer.paidTotal)}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-400">{customer.loans.length} loan{customer.loans.length === 1 ? '' : 's'} · Last loan {formatDate(customer.latestLoan.date)}</p>
            </button>
          ))}
        </div>
      )}

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add customer"
        icon={Users}
        onSubmit={handleAddCustomer}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">Save customer</Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Customer name *
            <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} required className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Phone
            <input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} type="tel" className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Credit limit
            <input value={creditLimit} onChange={(event) => setCreditLimit(event.target.value)} type="number" min="0" step="0.01" className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm" />
          </label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Address
            <input value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm" />
          </label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Notes
            <textarea value={customerNotes} onChange={(event) => setCustomerNotes(event.target.value)} rows={3} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedKey(null)}
        title={selectedCustomer ? selectedCustomer.name : 'Customer profile'}
        icon={Users}
      >
        {selectedCustomer && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl bg-slate-50 p-3 text-center"><HandCoins className="mx-auto h-5 w-5 text-amber-500" /><p className="mt-1 text-[11px] text-slate-500">Loaned</p><p className="mt-1 text-sm font-bold">{formatCurrency(selectedCustomer.loansTotal)}</p></div>
              <div className="rounded-xl bg-emerald-50 p-3 text-center"><CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500" /><p className="mt-1 text-[11px] text-slate-500">Paid</p><p className="mt-1 text-sm font-bold text-emerald-700">{formatCurrency(selectedCustomer.paidTotal)}</p></div>
              <div className="rounded-xl bg-indigo-50 p-3 text-center"><CircleDollarSign className="mx-auto h-5 w-5 text-indigo-500" /><p className="mt-1 text-[11px] text-slate-500">Balance</p><p className="mt-1 text-sm font-bold text-indigo-700">{formatCurrency(selectedCustomer.outstanding)}</p></div>
            </div>

            {selectedCustomer.phone && <p className="flex items-center gap-2 text-sm text-slate-600"><Phone className="h-4 w-4" />{selectedCustomer.phone}</p>}
            <div className="flex flex-wrap gap-2">
              {selectedCustomer.outstanding > 0 && selectedCustomer.phone && (
                <Button variant="outline" size="sm" onClick={() => openWhatsAppDebtReminder(selectedCustomer.loans.find((loan) => !['Fully Paid'].includes(loan.status)) || selectedCustomer.loans[0])}>Send reminder</Button>
              )}
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-2 font-bold text-slate-900"><History className="h-4 w-4 text-indigo-500" />Loan history</h3>
              <div className="space-y-2">
                {[...selectedCustomer.loans].sort((a, b) => new Date(b.date) - new Date(a.date)).map((loan) => {
                  const balance = (parseFloat(loan.amount) || 0) - (parseFloat(loan.paidAmount) || 0);
                  return (
                    <div key={loan.id} className="rounded-xl border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div><p className="font-bold text-slate-900">{formatCurrency(loan.amount)}</p><p className="mt-0.5 text-xs text-slate-500"><Clock3 className="mr-1 inline h-3 w-3" />{formatDateTime(loan.date)}</p></div>
                        {isLoanOverdue(loan) ? <Badge variant="destructive">Overdue</Badge> : balance <= 0 ? <Badge variant="success">Paid</Badge> : <Badge variant="warning">Balance {formatCurrency(balance)}</Badge>}
                      </div>
                      {(loan.payments || []).length > 0 && <p className="mt-2 text-xs text-slate-500">{loan.payments.length} repayment{loan.payments.length === 1 ? '' : 's'} recorded</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
