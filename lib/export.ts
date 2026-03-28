import { Transaction } from '@/store/useStore';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function downloadHistoryPDF(history: Transaction[]) {
  if (history.length === 0) return;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });
  const timestamp = new Date().toLocaleString();

  // Add Header
  doc.setFontSize(22);
  doc.setTextColor(40);
  doc.text('Joshclxx Digital Solution: Sales Report', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${timestamp}`, 14, 30);
  doc.text(`Total Transactions: ${history.length}`, 14, 35);
  
  const totalRevenue = history.reduce((sum, tx) => sum + tx.total, 0);
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235); // Blue color for revenue
  doc.text(`Total Revenue: ₱${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, 14, 45);

  // Prepare Table Data
  const tableData: any[][] = history.map((tx) => [
    {
      content: `${new Date(tx.timestamp).toLocaleDateString()}\n${new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      styles: { fontSize: 8 }
    },
    tx.id.toUpperCase(),
    tx.items.map(i => {
      const discount = i.discountLabel ? ` (${i.discountLabel}: -₱${((i.originalPrice ?? i.totalPrice) - i.totalPrice).toFixed(2)})` : '';
      return `• ${i.name} (x${i.pageCount})${discount}`;
    }).join('\n'),
    {
      content: `₱${tx.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`,
      styles: { halign: 'right', fontStyle: 'bold', fontSize: 10 }
    }
  ]);

  // Generate Table
  autoTable(doc, {
    startY: 55,
    head: [['Date/Time', 'Transaction ID', 'Detailed Items & Applied Discounts', 'Total Amount']],
    body: tableData,
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold', fontSize: 10 },
    styles: { fontSize: 9, cellPadding: 5, overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 70 },
      2: { cellWidth: 'auto' },
      3: { cellWidth: 50 }
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  // Save PDF
  const filenameDate = new Date().toISOString().split('T')[0];
  doc.save(`joshclxx_print_report_${filenameDate}.pdf`);
}
