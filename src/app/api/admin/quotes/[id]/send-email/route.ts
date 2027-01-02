import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { sendStudioEmail } from '@/lib/mailer';
import { renderStudioPdfBuffer } from '@/lib/pdf';
import { formatCurrency, formatShortDate } from '@/lib/format';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json().catch(() => ({}));
    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
      include: { items: { orderBy: { displayOrder: 'asc' } } },
    });

    if (!quote) {
      return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });
    }
    const targetEmail = String(body.to || quote.clientEmail || '').trim();
    if (!targetEmail) {
      return NextResponse.json({ error: 'Recipient email address is required.' }, { status: 400 });
    }

    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    const currency = settings?.currency || 'KES';
    const subtotal = quote.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const taxable = Math.max(0, subtotal - (quote.discount || 0));
    const grandTotal = taxable + (taxable * (quote.taxRate || 0)) / 100;

    const pdfBuffer = await renderStudioPdfBuffer(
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
      {
        studioName: settings?.studioName || 'AURELIA INTERIORS',
        slogan: settings?.slogan || '',
        address: settings?.address || '',
        contactPhone: settings?.contactPhone || '',
        contactEmail: settings?.contactEmail || '',
        taxPin: settings?.taxPin || '',
        currency,
        logoUrl: settings?.logoUrl || '',
        pdfAccentColor: settings?.pdfAccentColor || '#D4AF37',
        pdfFooterNote: settings?.pdfFooterNote || '',
      }
    );

    const customSubject = body.subject ? String(body.subject).trim() : '';
    const customMessage = body.message ? String(body.message).trim() : '';

    const res = await sendStudioEmail({
      to: targetEmail,
      subject:
        customSubject ||
        `Quotation ${quote.quoteNumber} from ${settings?.studioName || 'Aurelia Interiors'}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 8px; overflow: hidden;">
          <div style="background: #0A0A0A; color: #D4AF37; padding: 20px 24px;">
            <h2 style="margin: 0;">${settings?.studioName || 'AURELIA INTERIORS'}</h2>
          </div>
          <div style="padding: 24px; color: #18181B; line-height: 1.6;">
            <p>Dear ${quote.clientName},</p>
            ${
              customMessage
                ? `<p style="white-space: pre-line;">${customMessage.replace(/</g, '&lt;')}</p>`
                : `<p>Please find attached your official quotation <strong>${quote.quoteNumber}</strong> totaling <strong>${formatCurrency(grandTotal, currency)}</strong>.</p><p>We look forward to crafting your space.</p>`
            }
          </div>
        </div>
      `,
      text:
        customMessage ||
        `Dear ${quote.clientName}, please find attached Quotation ${quote.quoteNumber} totaling ${formatCurrency(grandTotal, currency)}.`,
      attachments: [
        {
          filename: `${quote.quoteNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });

    if (!res.sent) {
      return NextResponse.json({ error: res.reason || 'SMTP gateway not configured.' }, { status: 400 });
    }

    if (quote.status === 'DRAFT') {
      await prisma.quote.update({ where: { id: quote.id }, data: { status: 'SENT' } });
    }

    await recordAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      action: 'DOC_SHARED_EMAIL',
      targetType: 'Quote',
      targetId: quote.id,
      req,
      metadata: { docNumber: quote.quoteNumber, to: targetEmail },
    });

    return NextResponse.json({ success: true, message: `Quotation PDF sent to ${targetEmail}` });
  } catch (err: any) {
    console.error('Send quote email error:', err);
    return NextResponse.json({ error: err.message || 'Failed to send quotation email.' }, { status: 500 });
  }
}
