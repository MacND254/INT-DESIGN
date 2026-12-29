import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
      include: { items: { orderBy: { displayOrder: 'asc' } } },
    });

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found.' }, { status: 404 });
    }

    if (quote.convertedInvoiceId) {
      const existingInv = await prisma.invoice.findUnique({
        where: { id: quote.convertedInvoiceId },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });
      if (existingInv) {
        return NextResponse.json({ item: existingInv, alreadyConverted: true });
      }
    }

    const invoice = await prisma.$transaction(async (tx) => {
      const seq = await tx.documentSequence.upsert({
        where: { id: 'INVOICE' },
        update: { nextNumber: { increment: 1 } },
        create: { id: 'INVOICE', nextNumber: 1002 },
      });
      const assignedNum = seq.nextNumber === 1002 ? 1001 : seq.nextNumber - 1;
      const invoiceNumber = `INV-${assignedNum}`;

      const due = new Date();
      due.setDate(due.getDate() + 14);

      const createdInv = await tx.invoice.create({
        data: {
          invoiceNumber,
          sourceQuoteId: quote.id,
          clientName: quote.clientName,
          clientEmail: quote.clientEmail,
          clientPhone: quote.clientPhone,
          clientAddress: quote.clientAddress,
          issueDate: new Date(),
          dueDate: quote.dueDate || due,
          status: 'DRAFT',
          taxRate: quote.taxRate,
          discount: quote.discount,
          notes: quote.notes,
          terms: quote.terms,
          items: {
            create: quote.items.map((item, idx) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              displayOrder: idx,
            })),
          },
        },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });

      await tx.quote.update({
        where: { id: quote.id },
        data: {
          convertedInvoiceId: createdInv.id,
          status: quote.status === 'DRAFT' ? 'SENT' : quote.status,
        },
      });

      return createdInv;
    });

    return NextResponse.json({ item: invoice }, { status: 201 });
  } catch (err) {
    console.error('Convert quote error:', err);
    return NextResponse.json({ error: 'Failed to convert quote to invoice.' }, { status: 500 });
  }
}
