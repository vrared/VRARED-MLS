import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Property {
    title: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    area: number;
    district?: string;
    town?: string;
}

interface CMAData {
    subjectProperty: Property;
    comparables: Array<{
        property: Property;
        adjustedPrice: number;
        adjustments: Array<{
            field: string;
            amount: number;
            reason: string;
        }>;
    }>;
    suggestedPrice: {
        low: number;
        mid: number;
        high: number;
    };
    generatedDate: Date;
    agentName?: string;
}

export const exportCMAToPDF = (data: CMAData) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(30, 41, 59); // navy-900
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(212, 175, 55); // gold
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Comparative Market Analysis', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(`Generated: ${data.generatedDate.toLocaleDateString()}`, pageWidth / 2, 30, { align: 'center' });
    if (data.agentName) {
        doc.text(`Prepared by: ${data.agentName}`, pageWidth / 2, 36, { align: 'center' });
    }

    // Subject Property Section
    let yPos = 50;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Subject Property', 14, yPos);

    yPos += 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(data.subjectProperty.title, 14, yPos);

    yPos += 6;
    doc.setFontSize(10);
    if (data.subjectProperty.town && data.subjectProperty.district) {
        doc.text(`${data.subjectProperty.town}, ${data.subjectProperty.district}`, 14, yPos);
        yPos += 6;
    }
    doc.text(`${data.subjectProperty.bedrooms} Beds | ${data.subjectProperty.bathrooms} Baths | ${data.subjectProperty.area} sqft`, 14, yPos);

    // Comparables Table
    yPos += 15;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Comparable Sales', 14, yPos);

    yPos += 5;
    const tableData = data.comparables.map((comp, index) => [
        `Comp ${index + 1}`,
        comp.property.title.substring(0, 30),
        `₵${comp.property.price.toLocaleString()}`,
        `${comp.property.bedrooms}/${comp.property.bathrooms}`,
        `${comp.property.area}`,
        `₵${comp.adjustedPrice.toLocaleString()}`
    ]);

    autoTable(doc, {
        startY: yPos,
        head: [['#', 'Property', 'Sale Price', 'Beds/Baths', 'Area (sqft)', 'Adjusted Price']],
        body: tableData,
        theme: 'grid',
        headStyles: {
            fillColor: [30, 41, 59],
            textColor: [212, 175, 55],
            fontStyle: 'bold'
        },
        styles: {
            fontSize: 9,
            cellPadding: 3
        },
        columnStyles: {
            0: { cellWidth: 15 },
            1: { cellWidth: 50 },
            2: { cellWidth: 30, halign: 'right' },
            3: { cellWidth: 25, halign: 'center' },
            4: { cellWidth: 25, halign: 'center' },
            5: { cellWidth: 35, halign: 'right' }
        }
    });

    // Price Recommendation
    yPos = (doc as any).lastAutoTable.finalY + 15;

    doc.setFillColor(254, 252, 232); // gold-50
    doc.rect(14, yPos, pageWidth - 28, 40, 'F');

    yPos += 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Suggested List Price Range', pageWidth / 2, yPos, { align: 'center' });

    yPos += 10;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Low: ₵${data.suggestedPrice.low.toLocaleString()}`, pageWidth / 2 - 50, yPos);
    doc.text(`Mid: ₵${data.suggestedPrice.mid.toLocaleString()}`, pageWidth / 2, yPos);
    doc.text(`High: ₵${data.suggestedPrice.high.toLocaleString()}`, pageWidth / 2 + 50, yPos);

    yPos += 8;
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(212, 175, 55);
    doc.text(`₵${data.suggestedPrice.mid.toLocaleString()}`, pageWidth / 2, yPos, { align: 'center' });
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Recommended List Price', pageWidth / 2, yPos + 5, { align: 'center' });

    // Footer
    yPos = doc.internal.pageSize.getHeight() - 15;
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('This CMA is for informational purposes only and should not be considered a formal appraisal.', pageWidth / 2, yPos, { align: 'center' });
    doc.text('Market conditions may vary. Consult with a licensed real estate professional.', pageWidth / 2, yPos + 4, { align: 'center' });

    // Save PDF
    const filename = `CMA_${data.subjectProperty.title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.pdf`;
    doc.save(filename);
};
