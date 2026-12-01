import { jsPDF } from 'jspdf';
import { formatCurrency, formatDate, formatDateTime } from './formatters';

const safeFilePart = (value) => String(value || 'customer')
  .trim()
  .replace(/[^a-z0-9]+/gi, '-')
  .replace(/^-|-$/g, '') || 'customer';

const hexToRgb = (hex, fallback) => {
  const match = /^#([\da-f]{6})$/i.exec(String(hex || ''));
  if (!match) return fallback;
  return [parseInt(match[1].slice(0, 2), 16), parseInt(match[1].slice(2, 4), 16), parseInt(match[1].slice(4, 6), 16)];
};

const logoFormat = (logo) => /data:image\/png/i.test(logo) ? 'PNG' : 'JPEG';

export const downloadLoanStatementPdf = (loan, settings = {}) => {
  const shopName = settings.shopName || "Fatty's Shop";
  const shopSubtitle = settings.shopSubtitle || 'Loans & Supplies Tracker';
  const brandColor = hexToRgb(settings.brandColor, [30, 58, 138]);
  const breadColor = hexToRgb(settings.breadColor, [217, 119, 6]);
  const amount = parseFloat(loan.amount) || 0;
  const paid = parseFloat(loan.paidAmount) || 0;
  const balance = Math.max(amount - paid, 0);
  const payments = [...(loan.payments || [])].sort((a, b) => new Date(a.date) - new Date(b.date));

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = 20;

  doc.setFillColor(...brandColor);
  doc.rect(0, 0, pageWidth, 50, 'F');
  doc.setFillColor(...breadColor);
  doc.rect(0, 46, pageWidth, 4, 'F');
  doc.setTextColor(255, 255, 255);

  const textX = settings.shopLogo ? margin + 31 : margin;
  if (settings.shopLogo) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin, 7, 25, 32, 2, 2, 'F');
    try {
      doc.addImage(settings.shopLogo, logoFormat(settings.shopLogo), margin + 2, 9, 21, 28);
    } catch (error) {
      console.warn('Unable to add shop logo to PDF', error);
    }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(String(shopName), textX, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(String(shopSubtitle), textX, 27);
  const contactLine = [settings.shopPhone, settings.shopEmail].filter(Boolean).join('  |  ');
  if (contactLine) doc.text(contactLine, textX, 34);
  if (settings.shopAddress) doc.text(String(settings.shopAddress), textX, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CUSTOMER LOAN STATEMENT', pageWidth - margin, 43, { align: 'right' });

  y = 62;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('CUSTOMER', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.text(String(loan.customerName || 'Customer'), margin, y + 7);
  doc.setFontSize(10);
  if ((settings.showPhoneInStatements ?? true) && loan.phone) doc.text(String(loan.phone), margin, y + 13);

  doc.setFont('helvetica', 'bold');
  doc.text('STATEMENT DATE', pageWidth / 2 + 5, y);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDateTime(new Date().toISOString()), pageWidth / 2 + 5, y + 7);

  y += 29;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);

  const summary = [
    ['Loan amount', formatCurrency(amount)],
    ['Amount paid', formatCurrency(paid)],
    ['Balance owed', formatCurrency(balance)],
    ['Due date', loan.dueDate ? formatDate(loan.dueDate) : 'Not set'],
  ];

  y += 14;
  summary.forEach(([label, value], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + column * ((pageWidth - margin * 2) / 2);
    const rowY = y + row * 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(label.toUpperCase(), x, rowY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(value, x, rowY + 7);
  });

  y += 47;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 22, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('ITEMS / NOTES', margin + 5, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const notes = (settings.showNotesInStatements ?? true) && loan.notes ? String(loan.notes) : 'No items or notes included';
  const noteLines = doc.splitTextToSize(notes, pageWidth - margin * 2 - 10);
  doc.text(noteLines, margin + 5, y + 14);

  y += 32;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('PAYMENT HISTORY', margin, y);

  y += 8;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, pageWidth - margin * 2, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('DATE', margin + 4, y + 6);
  doc.text('AMOUNT', pageWidth - margin - 4, y + 6, { align: 'right' });

  y += 9;
  if (!payments.length) {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.text('No payments recorded', margin + 4, y + 8);
  } else {
    payments.forEach((payment, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const rowHeight = 9;
      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, pageWidth - margin * 2, rowHeight, 'F');
      }
      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.text(formatDateTime(payment.date), margin + 4, y + 6);
      doc.setFont('helvetica', 'bold');
      doc.text(formatCurrency(parseFloat(payment.amount) || 0), pageWidth - margin - 4, y + 6, { align: 'right' });
      y += rowHeight;
    });
  }

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, 278, pageWidth - margin, 278);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Thank you for doing business with us.', margin, 284);
  doc.text(`Generated by ${shopName}`, pageWidth - margin, 284, { align: 'right' });

  doc.save(`Loan-Statement-${safeFilePart(loan.customerName)}-${safeFilePart(loan.date)}.pdf`);
};
