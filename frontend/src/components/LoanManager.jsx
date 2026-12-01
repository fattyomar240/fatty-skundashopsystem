import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  HandCoins,
  Plus,
  Search,
  Trash2,
  Edit2,
  Download,
  MessageCircle,
  AlertTriangle,
  UserRound,
  FileDown,
} from 'lucide-react';
import {
  formatCurrency,
  formatDateTime,
  formatDate,
  getCurrentDateTimeLocal,
  isLoanOverdue,
  getDaysOverdue,
} from '../utils/formatters';
import { downloadLoansCsv } from '../utils/exportRecords';
import { openWhatsAppDebtReminder } from '../utils/whatsapp';
import { downloadLoanStatementPdf } from '../utils/loanPdf';
import PaymentModal from './PaymentModal';
import Modal from './Modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function LoanManager({
  loans,
  onAddLoan,
  onUpdateLoan,
  onDeleteLoan,
  onAddPayment,
  settings = {},
  initialOpenForm = false,
  initialFilter = 'all',
}) {
  const [searchParams] = useSearchParams();
  const paramFilter = searchParams.get('filter') || initialFilter || 'all';
  const shouldOpenNew = initialOpenForm || searchParams.get('action') === 'new';

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState(paramFilter);
  const [isNewLoanModalOpen, setIsNewLoanModalOpen] = useState(shouldOpenNew);
  const [selectedLoanForPayment, setSelectedLoanForPayment] = useState(null);
  const [editingLoan, setEditingLoan] = useState(null);
  const [openActionMenuId, setOpenActionMenuId] = useState(null);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    const f = searchParams.get('filter');
    if (f) setFilterStatus(f);
    if (searchParams.get('action') === 'new') {
      setIsNewLoanModalOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!openActionMenuId) return;

    const handlePointerDown = (event) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(event.target)) {
        setOpenActionMenuId(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenActionMenuId(null);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openActionMenuId]);

  const overdueCount = loans.filter(isLoanOverdue).length;

  // Form fields for new / edit loan
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [loanDateTime, setLoanDateTime] = useState(getCurrentDateTimeLocal());
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  const openNewLoanModal = () => {
    setEditingLoan(null);
    setCustomerName('');
    setPhone('');
    setAmount('');
    setLoanDateTime(getCurrentDateTimeLocal());
    setDueDate('');
    setNotes('');
    setIsNewLoanModalOpen(true);
  };

  const openEditLoanModal = (loan) => {
    setEditingLoan(loan);
    setCustomerName(loan.customerName || '');
    setPhone(loan.phone || '');
    setAmount(loan.amount || '');
    setLoanDateTime(loan.date ? loan.date.slice(0, 16) : getCurrentDateTimeLocal());
    setDueDate(loan.dueDate || '');
    setNotes(loan.notes || '');
    setIsNewLoanModalOpen(true);
  };

  const handleSaveLoan = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!customerName.trim() || !numAmount || numAmount <= 0) {
      toast.error('Missing Required Fields', {
        description: 'Please enter a customer name and a valid loan amount.',
      });
      return;
    }

    if (editingLoan) {
      const updated = {
        ...editingLoan,
        customerName: customerName.trim(),
        phone: phone.trim(),
        amount: numAmount,
        date: new Date(loanDateTime).toISOString(),
        dueDate: dueDate || null,
        notes: notes.trim(),
      };
      // re-evaluate status
      const paid = parseFloat(updated.paidAmount) || 0;
      if (paid >= numAmount) {
        updated.status = 'Fully Paid';
      } else if (paid > 0) {
        updated.status = 'Partially Paid';
      } else {
        updated.status = 'Pending';
      }
      onUpdateLoan(updated);
    } else {
      const newLoan = {
        id: 'loan-' + Date.now(),
        customerName: customerName.trim(),
        phone: phone.trim(),
        amount: numAmount,
        paidAmount: 0,
        date: new Date(loanDateTime).toISOString(),
        dueDate: dueDate || null,
        notes: notes.trim(),
        status: 'Pending',
        payments: [],
      };
      onAddLoan(newLoan);
    }

    setIsNewLoanModalOpen(false);
  };

  // Filter loans
  const filteredLoans = loans.filter((loan) => {
    const matchSearch =
      loan.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (loan.phone && loan.phone.includes(searchTerm));

    if (!matchSearch) return false;

    if (filterStatus === 'pending') return loan.status === 'Pending' && !isLoanOverdue(loan);
    if (filterStatus === 'partial') return loan.status === 'Partially Paid' && !isLoanOverdue(loan);
    if (filterStatus === 'overdue') return isLoanOverdue(loan);
    if (filterStatus === 'paid') return loan.status === 'Fully Paid';
    return true;
  });

  const renderStatusBadge = (loan, isPaid, paid) => {
    if (isPaid) return <Badge variant="success">Fully Paid</Badge>;
    const overdue = isLoanOverdue(loan);
    const days = getDaysOverdue(loan.dueDate);
    if (overdue) {
      return (
        <div className="flex flex-col sm:flex-row gap-1 items-end sm:items-center">
          <Badge variant="destructive" className="font-bold flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            <span>Overdue ({days}d)</span>
          </Badge>
          {paid > 0 && <Badge variant="warning">Partially Paid</Badge>}
        </div>
      );
    }
    if (paid > 0) return <Badge variant="warning">Partially Paid</Badge>;
    return <Badge variant="destructive">Pending</Badge>;
  };

  const closeActionMenu = () => setOpenActionMenuId(null);

  const renderActions = (loan, isPaid) => {
    const isMenuOpen = openActionMenuId === loan.id;
    const menuItemClass =
      'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors';

    return (
      <div className="flex items-center justify-end gap-1.5">
        {!isPaid && (
          <Button
            size="sm"
            variant="amber"
            onClick={() => {
              closeActionMenu();
              setSelectedLoanForPayment(loan);
            }}
            className="h-8 rounded-lg bg-amber-500 px-4 text-sm font-bold text-slate-950 shadow-sm hover:bg-amber-400"
          >
            Pay
          </Button>
        )}
        <div className="relative" ref={isMenuOpen ? actionMenuRef : null}>
          <button
            type="button"
            aria-label="More loan actions"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={() => setOpenActionMenuId(isMenuOpen ? null : loan.id)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              isMenuOpen
                ? 'bg-slate-100 text-slate-700'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <span aria-hidden="true" className="flex flex-col items-center gap-[3px]">
              <span className="block h-[3px] w-[3px] shrink-0 rounded-full bg-current" />
              <span className="block h-[3px] w-[3px] shrink-0 rounded-full bg-current" />
              <span className="block h-[3px] w-[3px] shrink-0 rounded-full bg-current" />
            </span>
          </button>
          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-1 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            >
              {!isPaid && (settings?.whatsappReminders ?? true) && (
                <button
                  type="button"
                  role="menuitem"
                  className={`${menuItemClass} text-emerald-700 hover:bg-emerald-50`}
                  onClick={() => {
                    closeActionMenu();
                    if (!loan.phone) {
                      toast.warning('No phone number', {
                        description: `Add a phone number for ${loan.customerName} to send a WhatsApp reminder.`,
                      });
                      return;
                    }
                    openWhatsAppDebtReminder(loan);
                  }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  WhatsApp reminder
                </button>
              )}
              {(settings?.loanPdfStatements ?? true) && <button
                type="button"
                role="menuitem"
                className={`${menuItemClass} text-indigo-700 hover:bg-indigo-50`}
                onClick={() => {
                  closeActionMenu();
                  downloadLoanStatementPdf(loan, settings);
                  toast.success('Loan statement downloaded');
                }}
              >
                <FileDown className="w-4 h-4 shrink-0" />
                Download loan PDF
              </button>}
              <button
                type="button"
                role="menuitem"
                className={`${menuItemClass} text-slate-700 hover:bg-slate-50`}
                onClick={() => {
                  closeActionMenu();
                  openEditLoanModal(loan);
                }}
              >
                <Edit2 className="w-4 h-4 shrink-0 text-slate-500" />
                Edit
              </button>
              <button
                type="button"
                role="menuitem"
                className={`${menuItemClass} text-rose-600 hover:bg-rose-50`}
                onClick={() => {
                  closeActionMenu();
                  if (!(settings?.confirmDestructiveActions ?? true) || window.confirm(`Delete loan record for ${loan.customerName}?`)) {
                    onDeleteLoan(loan.id);
                  }
                }}
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center space-x-2">
            <HandCoins className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500 flex-shrink-0" />
            <span>Customer Loans Management</span>
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Record loan date & time, amount taken, month/due date, and track repayments.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <Button
            variant="outline"
            onClick={() => {
              if (!filteredLoans.length) {
                toast.warning('No records to download', {
                  description: 'Record a customer loan first.',
                });
                return;
              }
              downloadLoansCsv(filteredLoans);
              toast.success('Loans exported to CSV');
            }}
            className="flex items-center justify-center space-x-2 w-full sm:w-auto"
          >
            <Download className="w-4 h-4" />
            <span>Download Loans</span>
          </Button>
          <Button
            variant="amber"
            onClick={openNewLoanModal}
            className="flex items-center justify-center space-x-2 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Record New Customer Loan</span>
          </Button>
        </div>
      </div>

      {/* Controls: Search and Filter Tabs */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 -mx-1 px-1">
          {[
            { id: 'all', label: `All Loans (${loans.length})` },
            { id: 'overdue', label: `Overdue (${overdueCount})`, isAlert: overdueCount > 0 },
            { id: 'pending', label: 'Pending' },
            { id: 'partial', label: 'Partially Paid' },
            { id: 'paid', label: 'Fully Paid' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                filterStatus === tab.id
                  ? 'bg-slate-900 text-white'
                  : tab.isAlert
                  ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.isAlert && <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Loans Table / Cards */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:border-slate-700 dark:bg-slate-900">
        {filteredLoans.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <HandCoins className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-slate-700 font-bold text-base">No Customer Loans Found</h3>
            <p className="text-slate-400 text-xs mt-1">
              Try adjusting your search filter or click "Record New Customer Loan".
            </p>
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredLoans.map((loan) => {
                const total = parseFloat(loan.amount) || 0;
                const paid = parseFloat(loan.paidAmount) || 0;
                const owed = total - paid;
                const isPaid = owed <= 0;

                return (
                  <div key={loan.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{loan.customerName}</div>
                        {loan.phone && <div className="text-xs text-slate-400">{loan.phone}</div>}
                      </div>
                      {renderStatusBadge(loan, isPaid, paid)}
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                      <div>
                        <div className="text-slate-400 font-semibold uppercase">Date & Time</div>
                        <div className="font-medium text-slate-700">{formatDateTime(loan.date)}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold uppercase">Due Date</div>
                        <div className={`font-medium ${isLoanOverdue(loan) ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
                          {loan.dueDate ? formatDate(loan.dueDate) : 'Not set'}
                          {isLoanOverdue(loan) && (
                            <span className="block text-[10px] text-rose-600 font-bold">Past due!</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold uppercase">Loan Amount</div>
                        <div className="font-bold text-slate-900">{formatCurrency(total)}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold uppercase">Paid</div>
                        <div className="font-semibold text-emerald-700">{formatCurrency(paid)}</div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-slate-400 font-semibold uppercase">Balance Owed</div>
                        <div className="font-bold text-amber-700">{formatCurrency(owed)}</div>
                      </div>
                    </div>

                    {loan.notes && (
                      <p className="text-xs text-slate-500 italic truncate">"{loan.notes}"</p>
                    )}

                    {renderActions(loan, isPaid)}
                  </div>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[860px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#f8fafc] text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <th className="px-5 py-5 text-slate-600">Customer</th>
                    <th className="px-5 py-5 text-slate-600">Date &amp; Time Taken</th>
                    <th className="px-5 py-5 text-slate-600">Due Date</th>
                    <th className="px-5 py-5 text-slate-600">Loan Amount</th>
                    <th className="px-5 py-5 text-slate-600">Amount Paid</th>
                    <th className="px-5 py-5 text-slate-600">Balance Owed</th>
                    <th className="px-5 py-5 text-slate-600">Status</th>
                    <th className="px-5 py-5 text-right text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredLoans.map((loan) => {
                    const total = parseFloat(loan.amount) || 0;
                    const paid = parseFloat(loan.paidAmount) || 0;
                    const owed = total - paid;
                    const isPaid = owed <= 0;

                    return (
                      <tr key={loan.id} className="group bg-white transition-colors hover:bg-indigo-50/40 dark:bg-slate-900 dark:hover:bg-slate-800/70">
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle`}>
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              <UserRound className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="font-bold text-slate-900 dark:text-slate-100">{loan.customerName}</div>
                              {loan.phone && (
                                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{loan.phone}</div>
                              )}
                              {loan.notes && (
                                <div className="max-w-[13rem] whitespace-normal text-xs leading-relaxed italic text-slate-500 dark:text-slate-400">"{loan.notes}"</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle text-xs font-medium leading-relaxed text-slate-600`}>
                          {formatDateTime(loan.date)}
                        </td>
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle text-xs font-medium`}>
                          {loan.dueDate ? (
                            <div className={isLoanOverdue(loan) ? 'text-rose-600 font-bold flex items-center gap-1' : 'text-slate-600'}>
                              {isLoanOverdue(loan) && <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />}
                              <span>{formatDate(loan.dueDate)}</span>
                            </div>
                          ) : (
                            <span className="text-slate-300">Not set</span>
                          )}
                        </td>
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle text-base font-extrabold text-slate-900`}>
                          {formatCurrency(total)}
                        </td>
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle text-base font-bold text-emerald-700`}>
                          {formatCurrency(paid)}
                        </td>
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle text-base font-bold text-slate-800`}>
                          {formatCurrency(owed)}
                        </td>
                        <td className={`${settings?.compactLoanTable ? 'py-3' : 'py-6'} px-5 align-middle`}>{renderStatusBadge(loan, isPaid, paid)}</td>
                        <td className="px-5 py-6 text-right whitespace-nowrap align-middle overflow-visible">
                          {renderActions(loan, isPaid)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal: New / Edit Customer Loan */}
      <Modal
        isOpen={isNewLoanModalOpen}
        onClose={() => setIsNewLoanModalOpen(false)}
        title={editingLoan ? 'Edit Customer Loan' : 'Record New Customer Loan'}
        icon={HandCoins}
        onSubmit={handleSaveLoan}
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsNewLoanModalOpen(false)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm shadow transition-all"
            >
              {editingLoan ? 'Save Changes' : 'Record Loan'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="+220 555-0192"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Loan Amount (GMD) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Due Date (Optional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
            Date & Time Taken *
          </label>
          <input
            type="datetime-local"
            required
            value={loanDateTime}
            onChange={(e) => setLoanDateTime(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
            Items Taken / Notes
          </label>
          <textarea
            rows={2}
            placeholder="e.g. 2 loaves bread, 1kg sugar..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
          />
        </div>
      </Modal>

      {/* Payment Recording Modal */}
      <PaymentModal
        isOpen={Boolean(selectedLoanForPayment)}
        onClose={() => setSelectedLoanForPayment(null)}
        loan={selectedLoanForPayment}
        onSavePayment={onAddPayment}
      />
    </div>
  );
}
