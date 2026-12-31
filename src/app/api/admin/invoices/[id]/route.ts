import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : null;

    let expiresAtUpdate: Date | null | undefined = undefined;
    if (body.publicTokenExpiresAt !== undefined) {
      expiresAtUpdate = body.publicTokenExpiresAt ? new Date(body.publicTokenExpiresAt) : null;
    } else if (body.expiryDays !== undefined) {
      const days = Number(body.expiryDays);
      expiresAtUpdate =
        days > 0 ? new Date(Date.now() + days * 24 * 60 * 60 * 1000) : null;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (items) {
        await tx.invoiceItem.deleteMany({ where: { invoiceId: params.id } });
      }

      return tx.invoice.update({
        where: { id: params.id },
        data: {
          ...(body.clientName !== undefined && { clientName: String(body.clientName).trim() }),
          ...(body.clientEmail !== undefined && { clientEmail: body.clientEmail ? String(body.clientEmail).trim() : null }),
          ...(body.clientPhone !== undefined && { clientPhone: body.clientPhone ? String(body.clientPhone).trim() : null }),
          ...(body.clientAddress !== undefined && { clientAddress: body.clientAddress ? String(body.clientAddress).trim() : null }),
          ...(body.issueDate !== undefined && { issueDate: new Date(body.issueDate) }),
          ...(body.dueDate !== undefined && { dueDate: body.dueDate ? new Date(body.dueDate) : null }),
          ...(body.status !== undefined && ['DRAFT', 'SENT', 'PAID', 'OVERDUE'].includes(body.status) && { status: body.status }),
          ...(body.taxRate !== undefined && { taxRate: Number(body.taxRate) }),
          ...(body.discount !== undefined && { discount: Number(body.discount) }),
          ...(body.notes !== undefined && { notes: body.notes ? String(body.notes) : null }),
          ...(body.terms !== undefined && { terms: body.terms ? String(body.terms) : null }),
          ...(body.publicTokenRevoked !== undefined && {
            publicTokenRevoked: Boolean(body.publicTokenRevoked),
          }),
          ...(expiresAtUpdate !== undefined && { publicTokenExpiresAt: expiresAtUpdate }),
          ...(body.regeneratePublicToken === true && {
            publicToken: crypto.randomBytes(18).toString('hex'),
            publicTokenRevoked: false,
          }),
          ...(items && {
            items: {
              create: items.map((item: any, idx: number) => ({
                description: String(item.description || 'Design Service'),
                quantity: Math.max(0, Number(item.quantity ?? 1)),
                unitPrice: Math.max(0, Number(item.unitPrice ?? 0)),
                displayOrder: idx,
              })),
            },
          }),
        },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });
    });

    if (
      body.publicTokenRevoked !== undefined ||
      expiresAtUpdate !== undefined ||
      body.regeneratePublicToken === true
    ) {
      await recordAuditLog({
        actorId: auth.session.sub,
        actorEmail: auth.session.email,
        action: 'DOC_LINK_UPDATED',
        targetType: 'Invoice',
        targetId: updated.id,
        req,
        metadata: {
          docNumber: updated.invoiceNumber,
          publicTokenRevoked: updated.publicTokenRevoked,
          publicTokenExpiresAt: updated.publicTokenExpiresAt,
          regenerated: Boolean(body.regeneratePublicToken),
        },
      });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('Update invoice error:', err);
    return NextResponse.json({ error: 'Failed to update invoice.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    await prisma.invoice.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete invoice error:', err);
    return NextResponse.json({ error: 'Failed to delete invoice.' }, { status: 500 });
  }
}
