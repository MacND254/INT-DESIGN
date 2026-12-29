import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const invoices = await prisma.invoice.findMany({
    include: { items: { orderBy: { displayOrder: 'asc' } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ items: invoices });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const clientName = String(body.clientName || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!clientName) {
      return NextResponse.json({ error: 'Client name is required.' }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: 'At least one line item is required.' }, { status: 400 });
    }

    const created = await prisma.$transaction(async (tx) => {
      const seq = await tx.documentSequence.upsert({
        where: { id: 'INVOICE' },
        update: { nextNumber: { increment: 1 } },
        create: { id: 'INVOICE', nextNumber: 1002 },
      });
      const assignedNum = seq.nextNumber === 1002 ? 1001 : seq.nextNumber - 1;
      const invoiceNumber = `INV-${assignedNum}`;

      return tx.invoice.create({
        data: {
          invoiceNumber,
          clientName,
          clientEmail: body.clientEmail ? String(body.clientEmail).trim() : null,
          clientPhone: body.clientPhone ? String(body.clientPhone).trim() : null,
          clientAddress: body.clientAddress ? String(body.clientAddress).trim() : null,
          issueDate: body.issueDate ? new Date(body.issueDate) : new Date(),
          dueDate: body.dueDate ? new Date(body.dueDate) : null,
          status: ['DRAFT', 'SENT', 'PAID', 'OVERDUE'].includes(body.status) ? body.status : 'DRAFT',
          taxRate: Number(body.taxRate ?? 16),
          discount: Number(body.discount ?? 0),
          notes: body.notes ? String(body.notes) : null,
          terms: body.terms ? String(body.terms) : null,
          items: {
            create: items.map((item: any, idx: number) => ({
              description: String(item.description || 'Design Service'),
              quantity: Math.max(0, Number(item.quantity ?? 1)),
              unitPrice: Math.max(0, Number(item.unitPrice ?? 0)),
              displayOrder: idx,
            })),
          },
        },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('Create invoice error:', err);
    return NextResponse.json({ error: 'Failed to create invoice.' }, { status: 500 });
  }
}
