import { formatCurrency, formatDate } from './formatters';

export const cleanPhoneNumber = (phone) => {
  if (!phone) return '';
  let cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  // If 7 digits (Gambia standard local mobile number e.g. 7xxxxxx or 3xxxxxx or 2xxxxxx), prepend 220
  if (cleaned.length === 7) {
    cleaned = '220' + cleaned;
  }
  return cleaned;
};

export const openWhatsAppDebtReminder = (loan) => {
  const phone = cleanPhoneNumber(loan.phone);
  const remaining = (parseFloat(loan.amount) || 0) - (parseFloat(loan.paidAmount) || 0);
  const formattedBalance = formatCurrency(remaining);
  const dateStr = formatDate(loan.date);
  const dueStr = loan.dueDate ? `\n*Due Date:* ${formatDate(loan.dueDate)}` : '';

  const message = `Hello *${loan.customerName}*,\n\nThis is a friendly reminder from *Fatty's Shop* regarding your outstanding balance:\n\n*Amount Due:* ${formattedBalance}\n*Purchase Date:* ${dateStr}${dueStr}\n\nPlease let us know when you can settle this balance. Thank you!`;

  const url = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  window.open(url, '_blank', 'noopener,noreferrer');
};

export const openWhatsAppPaymentReceipt = (loan, paymentAmount, remainingBalance) => {
  const phone = cleanPhoneNumber(loan.phone);
  const formattedPaid = formatCurrency(paymentAmount);
  const formattedRemaining = formatCurrency(remainingBalance);

  const message = `Hello *${loan.customerName}*,\n\n*Payment Receipt - Fatty's Shop*\n\nWe have received your payment of *${formattedPaid}*.\n*Remaining Balance:* ${formattedRemaining}\n*Date:* ${formatDate(new Date().toISOString())}\n\nThank you for doing business with us!`;

  const url = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  window.open(url, '_blank', 'noopener,noreferrer');
};
