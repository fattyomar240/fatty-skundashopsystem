import React, { useEffect, useState } from 'react';
import { CheckCircle, HandCoins, History, MessageCircle } from 'lucide-react';
import { formatCurrency, formatDateTime, getCurrentDateTimeLocal } from '../utils/formatters';
import { openWhatsAppPaymentReceipt } from '../utils/whatsapp';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import Modal from './Modal';

export default function PaymentModal({ isOpen, onClose, loan, onSavePayment }) {
  const totalAmount = parseFloat(loan?.amount) || 0;
  const currentPaid = parseFloat(loan?.paidAmount) || 0;
  const remaining = totalAmount - currentPaid;

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDateTime, setPaymentDateTime] = useState(getCurrentDateTimeLocal());
  const [note, setNote] = useState('');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);

  useEffect(() => {
    if (!isOpen || !loan) return;
    const nextRemaining = (parseFloat(loan.amount) || 0) - (parseFloat(loan.paidAmount) || 0);
    setPaymentAmount(nextRemaining > 0 ? nextRemaining.toFixed(2) : '');
    setPaymentDateTime(getCurrentDateTimeLocal());
    setNote('');
    setSendWhatsApp(Boolean(loan?.phone));
  }, [isOpen, loan]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loan) return;
    const amountNum = parseFloat(paymentAmount);
    if (!amountNum || amountNum <= 0) {
      toast.error('Invalid Payment Amount', {
        description: 'Please enter a valid amount greater than zero.',
      });
      return;
    }
    if (amountNum > remaining + 0.01) {
      toast.error('Amount Too High', {
        description: `Payment cannot exceed the remaining balance of ${formatCurrency(remaining)}.`,
      });
      return;
    }

    onSavePayment(loan.id, amountNum, paymentDateTime, note);

    if (sendWhatsApp) {
      const newRemaining = Math.max(0, remaining - amountNum);
      openWhatsAppPaymentReceipt(loan, amountNum, newRemaining);
    }

    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(isOpen && loan)}
      onClose={onClose}
      title="Record Customer Payment"
      icon={HandCoins}
      onSubmit={handleSubmit}
      footer={
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
          <label className="flex items-center space-x-2 text-xs text-slate-700 font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sendWhatsApp}
              onChange={(e) => setSendWhatsApp(e.target.checked)}
              className="rounded text-amber-500 focus:ring-amber-500 h-4 w-4"
            />
            <span className="flex items-center gap-1.5 text-emerald-700">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Send WhatsApp Receipt</span>
            </span>
          </label>

          <div className="flex items-center space-x-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="amber"
              className="flex items-center space-x-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Confirm Payment</span>
            </Button>
          </div>
        </div>
      }
    >
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
        <div className="text-xs text-slate-500 font-semibold uppercase">Customer</div>
        <div className="text-base font-bold text-slate-900 break-words flex items-center justify-between">
          <span>{loan?.customerName}</span>
          {loan?.phone && <span className="text-xs font-normal text-slate-500">({loan.phone})</span>}
        </div>
        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs text-slate-600 pt-2 border-t border-slate-200 mt-2">
          <span>Total Loan: <strong className="text-slate-900">{formatCurrency(totalAmount)}</strong></span>
          <span>Already Paid: <strong className="text-emerald-700">{formatCurrency(currentPaid)}</strong></span>
        </div>
        <div className="text-sm font-bold text-amber-700 pt-1 flex justify-between gap-2">
          <span>Remaining Balance Owed:</span>
          <span>{formatCurrency(remaining)}</span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Payment Amount (GMD)
          </label>
          <span className="text-xs text-slate-500 font-medium">
            Balance: <strong className="text-amber-700">{formatCurrency(remaining)}</strong>
          </span>
        </div>

        <div className="relative flex items-center">
          <span className="absolute left-3.5 text-slate-400 font-bold text-base select-none pointer-events-none">
            D
          </span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max={remaining}
            required
            placeholder="0.00"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            className="w-full pl-9 pr-28 py-3 bg-white border border-slate-300 rounded-xl text-lg font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-xs"
          />
          <button
            type="button"
            onClick={() => setPaymentAmount(remaining.toFixed(2))}
            className="absolute right-2 top-2 bottom-2 px-3 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-extrabold rounded-lg transition-all shadow-sm flex items-center gap-1.5 border border-amber-400 cursor-pointer"
            title="Auto-fill the entire remaining debt"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Pay Full</span>
          </button>
        </div>

        {/* Quick Amount Suggestion Chips */}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Quick:</span>
          <button
            type="button"
            onClick={() => setPaymentAmount(remaining.toFixed(2))}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
              parseFloat(paymentAmount) === remaining
                ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-xs ring-1 ring-amber-400'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            ⚡ Full ({formatCurrency(remaining)})
          </button>
          {remaining >= 20 && (
            <button
              type="button"
              onClick={() => setPaymentAmount((remaining / 2).toFixed(2))}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                parseFloat(paymentAmount) === parseFloat((remaining / 2).toFixed(2))
                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-xs ring-1 ring-amber-400'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              50% ({formatCurrency(remaining / 2)})
            </button>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
          Payment Date & Time
        </label>
        <input
          type="datetime-local"
          required
          value={paymentDateTime}
          onChange={(e) => setPaymentDateTime(e.target.value)}
          className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
          Optional Note
        </label>
        <input
          type="text"
          placeholder="e.g. Cash payment / partial settlement"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        />
      </div>

      {loan?.payments && loan.payments.length > 0 && (
        <div className="pt-1">
          <h4 className="text-xs font-bold text-slate-700 uppercase flex items-center space-x-1 mb-2">
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>Payment History</span>
          </h4>
          <div className="max-h-32 overflow-y-auto space-y-1.5 border border-slate-200 rounded-xl p-2 bg-slate-50">
            {loan.payments.map((p, idx) => (
              <div key={p.id || idx} className="text-xs flex justify-between items-center gap-2 text-slate-600 border-b border-slate-200/60 pb-1 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800">{formatDateTime(p.date)}</span>
                  {p.note && <span className="text-slate-400 block text-[10px] truncate">{p.note}</span>}
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-emerald-700">+{formatCurrency(p.amount)}</span>
                  <button
                    type="button"
                    onClick={() => openWhatsAppPaymentReceipt(loan, p.amount, remaining)}
                    className="p-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                    title="Send WhatsApp Receipt for this payment"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
