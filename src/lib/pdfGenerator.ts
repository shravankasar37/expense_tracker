import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface Entry {
  id: string;
  amount: number;
  description: string;
  timestamp: any;
  userId: string;
  type: 'income' | 'expense';
}

export const generatePDF = (entries: Entry[], balance: number) => {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(22);
  doc.setTextColor(31, 40, 51); // Dark blueish
  doc.text('Expense & Income Report', 14, 22);
  
  // Meta Info
  doc.setFontSize(11);
  doc.setTextColor(100);
  const dateStr = new Date().toLocaleDateString();
  doc.text(`Generated on: ${dateStr}`, 14, 30);
  doc.text(`Remaining Balance: ₹${balance.toFixed(2)}`, 14, 36);

  // Prepare Data for AutoTable
  const tableData = entries.map((entry, index) => {
    const dateStr = entry.timestamp?.toDate ? entry.timestamp.toDate().toLocaleString() : new Date().toLocaleString();
    const typeLabel = entry.type === 'income' ? '+ Income' : '- Expense';
    
    return [
      (index + 1).toString(),
      entry.description,
      typeLabel,
      `₹${Math.abs(entry.amount).toFixed(2)}`,
      dateStr
    ];
  });

  // Table
  autoTable(doc, {
    startY: 45,
    head: [['#', 'Description', 'Type', 'Amount', 'Date & Time']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [69, 162, 158], // var(--primary-accent) approx
      textColor: [255, 255, 255]
    },
    styles: {
      font: 'helvetica',
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 25 },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 45 },
    }
  });

  // Save the PDF
  doc.save(`Report_${dateStr.replace(/\//g, '-')}.pdf`);
};
