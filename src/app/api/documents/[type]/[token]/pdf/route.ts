import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { renderStudioPdfBuffer } from '@/lib/pdf';
import { formatShortDate } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
  req: Request,
  { params }: { params: { type: string; token: string } }
) {
  try {
    const docType = params.type.toLowerCase();
    const token = params.token;
    const { searchParams } = new URL(req.url);
    const isDownload =
      searchParams.get('download') === '1' || searchParams.get('download') === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';

    if (docType !== 'quote' && docType !== 'invoice') {
      return NextResponse.json({ error: 'Invalid document type.' }, { status: 400 });
    }

    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    const branding = {
      studioName: settings?.studioName || 'AURELIA INTERIORS',
      slogan: settings?.slogan || '',
      address: settings?.address || '',
      contactPhone: settings?.contactPhone || '',
      contactEmail: settings?.contactEmail || '',
      taxPin: settings?.taxPin || '',
      currency: settings?.currency || 'KES',
      logoUrl: settings?.logoUrl || '',
      pdfAccentColor: settings?.pdfAccentColor || '#D4AF37',
      pdfFooterNote: settings?.pdfFooterNote || '',
    };

    if (docType === 'quote') {
      const quote = await prisma.quote.findUnique({
        where: { publicToken: token },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });
      if (!quote) {
        return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });
      }

      const buffer = await renderStudioPdfBuffer(
        {
          docType: 'QUOTE',
          docNumber: quote.quoteNumber,
          clientName: quote.clientName,
          clientEmail: quote.clientEmail,
          clientPhone: quote.clientPhone,
          clientAddress: quote.clientAddress,
          issueDate: formatShortDate(quote.issueDate),
          dueDate: quote.dueDate ? formatShortDate(quote.dueDate) : null,
          status: quote.status,
          taxRate: quote.taxRate,
          discount: quote.discount,
          notes: quote.notes,
          terms: quote.terms || settings?.pdfTerms,
          items: quote.items,
        },
        branding
      );

      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `${disposition}; filename="${quote.quoteNumber}.pdf"`,
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { publicToken: token },
      include: { items: { orderBy: { displayOrder: 'asc' } } },
    });
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
    }

    const buffer = await renderStudioPdfBuffer(
      {
        docType: 'INVOICE',
        docNumber: invoice.invoiceNumber,
        clientName: invoice.clientName,
        clientEmail: invoice.clientEmail,
        clientPhone: invoice.clientPhone,
        clientAddress: invoice.clientAddress,
        issueDate: formatShortDate(invoice.issueDate),
        dueDate: invoice.dueDate ? formatShortDate(invoice.dueDate) : null,
        status: invoice.status,
        taxRate: invoice.taxRate,
        discount: invoice.discount,
        notes: invoice.notes,
        terms: invoice.terms || settings?.pdfTerms,
        items: invoice.items,
      },
      branding
    );

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${disposition}; filename="${invoice.invoiceNumber}.pdf"`,
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('PDF generation error:', err);
    return NextResponse.json({ error: `Failed to generate PDF: ${detail}` }, { status: 500 });
  }
}
