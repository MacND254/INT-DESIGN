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
    const invoice = await prisma.invoice.findUnique({
      where: { id: params.id },
      include: { items: { orderBy: { displayOrder: 'asc' } } },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
    }
    const targetEmail = String(body.to || invoice.clientEmail || '').trim();
    if (!targetEmail) {
      return NextResponse.json({ error: 'Recipient email address is required.' }, { status: 400 });
    }

    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    const currency = settings?.currency || 'KES';
    const subtotal = invoice.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const taxable = Math.max(0, subtotal - (invoice.discount || 0));
    const grandTotal = taxable + (taxable * (invoice.taxRate || 0)) / 100;

    const pdfBuffer = await renderStudioPdfBuffer(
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
        `Invoice ${invoice.invoiceNumber} from ${settings?.studioName || 'Aurelia Interiors'}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 8px; overflow: hidden;">
          <div style="background: #0A0A0A; color: #D4AF37; padding: 20px 24px;">
            <h2 style="margin: 0;">${settings?.studioName || 'AURELIA INTERIORS'}</h2>
          </div>
          <div style="padding: 24px; color: #18181B; line-height: 1.6;">
            <p>Dear ${invoice.clientName},</p>
            ${
              customMessage
                ? `<p style="white-space: pre-line;">${customMessage.replace(/</g, '&lt;')}</p>`
                : `<p>Please find attached Tax Invoice <strong>${invoice.invoiceNumber}</strong> totaling <strong>${formatCurrency(grandTotal, currency)}</strong>.</p><p>Thank you for your business.</p>`
            }
          </div>
        </div>
      `,
      text:
        customMessage ||
        `Dear ${invoice.clientName}, please find attached Invoice ${invoice.invoiceNumber} totaling ${formatCurrency(grandTotal, currency)}.`,
      attachments: [
        {
          filename: `${invoice.invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });

    if (!res.sent) {
      return NextResponse.json({ error: res.reason || 'SMTP gateway not configured.' }, { status: 400 });
    }

    if (invoice.status === 'DRAFT') {
      await prisma.invoice.update({ where: { id: invoice.id }, data: { status: 'SENT' } });
    }

    await recordAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      action: 'DOC_SHARED_EMAIL',
      targetType: 'Invoice',
      targetId: invoice.id,
      req,
      metadata: { docNumber: invoice.invoiceNumber, to: targetEmail },
    });

    return NextResponse.json({ success: true, message: `Invoice PDF sent to ${targetEmail}` });
  } catch (err: any) {
    console.error('Send invoice email error:', err);
    return NextResponse.json({ error: err.message || 'Failed to send invoice email.' }, { status: 500 });
  }
}
