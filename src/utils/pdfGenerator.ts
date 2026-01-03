import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CMAReportData } from '../types/cma';

export const generateCMAPdf = (report: CMAReportData) => {
    // Create new PDF document
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Formatting helpers
    const formatCurrency = (amount: number) =>
        `GHS ${new Intl.NumberFormat('en-GH', { minimumFractionDigits: 0 }).format(amount)}`;

    // --- PAGE 1: COVER PAGE ---

    // Header Color Bar
    doc.setFillColor(10, 25, 47); // Navy 900
    doc.rect(0, 0, pageWidth, 40, 'F');

    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Comparative Market Analysis', 20, 25);

    // Subject Property Title
    doc.setTextColor(10, 25, 47);
    doc.setFontSize(22);
    doc.text(report.subjectProperty.address.split(',')[0], 20, 70); // Just street part if long

    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.text(report.subjectProperty.location.lat ? 'Ho, Volta Region' : 'Location Not specified', 20, 80);

    // Subject Details Box
    doc.setFillColor(248, 250, 252); // Slate 50
    doc.rect(20, 90, pageWidth - 40, 40, 'F');
    doc.setDrawColor(226, 232, 240); // Border
    doc.rect(20, 90, pageWidth - 40, 40, 'S');

    doc.setFontSize(12);
    doc.setTextColor(10, 25, 47);
    doc.text(`Bedrooms: ${report.subjectProperty.bedrooms}`, 30, 105);
    doc.text(`Bathrooms: ${report.subjectProperty.bathrooms}`, 30, 115);
    doc.text(`Size: ${report.subjectProperty.size} ${report.subjectProperty.sizeUnit}`, 100, 105);
    doc.text(`Condition: ${report.subjectProperty.condition}`, 100, 115);

    // Valuation Recommendation Highlight
    doc.setFillColor(234, 179, 8); // Gold 500
    doc.rect(20, 150, pageWidth - 40, 50, 'F');

    doc.setTextColor(10, 25, 47);
    doc.setFontSize(14);
    doc.text('RECOMMENDED LIST PRICE', pageWidth / 2, 165, { align: 'center' });

    doc.setFontSize(30);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(report.valuation.suggestedListPrice), pageWidth / 2, 180, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Range: ${formatCurrency(report.valuation.lowRange)} - ${formatCurrency(report.valuation.highRange)}`, pageWidth / 2, 192, { align: 'center' });

    // Prepared By
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Prepared for:', 20, 240);
    doc.text('Prepared by:', 120, 240);

    doc.setFontSize(12);
    doc.setTextColor(10, 25, 47);
    doc.text(report.clientName, 20, 248);
    doc.text(report.createdBy.name, 120, 248);
    doc.text(report.createdBy.company, 120, 254);

    doc.text(new Date(report.createdAt).toLocaleDateString(), 20, 270);

    // --- PAGE 2: COMPARABLES AND ANALYSIS ---
    doc.addPage();

    // Header
    doc.setFillColor(10, 25, 47);
    doc.rect(0, 0, pageWidth, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text('Market Analysis Detail', 20, 13);

    // Market Statistics
    doc.setTextColor(10, 25, 47);
    doc.setFontSize(14);
    doc.text('Market Statistics', 20, 40);

    autoTable(doc, {
        startY: 45,
        head: [['Metric', 'Value']],
        body: [
            ['Average Adjusted Price', formatCurrency(report.marketAnalysis.averagePrice)],
            ['Average Price / SqFt', `GHS ${report.marketAnalysis.averagePricePerSqFt}`],
            ['Lowest Comparable', formatCurrency(report.marketAnalysis.lowestPrice)],
            ['Highest Comparable', formatCurrency(report.marketAnalysis.highestPrice)],
            ['Total Comparables', report.marketAnalysis.totalComparables.toString()]
        ],
        theme: 'striped',
        headStyles: { fillColor: [10, 25, 47] },
        styles: { fontSize: 10 }
    });

    // Comparables Table
    const lastY = (doc as any).lastAutoTable.finalY || 100;

    doc.setFontSize(14);
    doc.text('Comparable Properties', 20, lastY + 20);

    const compsBody = report.comparables.map(comp => [
        comp.address.substring(0, 25), // Truncate address if long
        comp.status,
        `${comp.bedrooms}bd/${comp.bathrooms}ba`,
        formatCurrency(comp.price),
        comp.netAdjustment !== 0 ? (comp.netAdjustment > 0 ? '+' : '') + formatCurrency(comp.netAdjustment) : '-',
        formatCurrency(comp.adjustedPrice)
    ]);

    autoTable(doc, {
        startY: lastY + 25,
        head: [['Address', 'Status', 'Details', 'Sold Price', 'Adjustments', 'Adj. Value']],
        body: compsBody,
        theme: 'grid',
        headStyles: { fillColor: [234, 179, 8], textColor: [10, 25, 47] }, // Gold header
        styles: { fontSize: 9, cellPadding: 3 }
    });

    // Reasoning
    const reasoningY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(14);
    doc.text('Valuation Analysis', 20, reasoningY);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitReasoning = doc.splitTextToSize(report.valuation.reasoning, pageWidth - 40);
    doc.text(splitReasoning, 20, reasoningY + 10);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('VRARED MLS System • Generated Report', pageWidth / 2, 290, { align: 'center' });

    // Save
    doc.save(`CMA_Report_${report.clientName.replace(/\s+/g, '_')}.pdf`);
};
