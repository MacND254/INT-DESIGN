import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const channel = String(body.channel || 'whatsapp');
    const docType = String(body.docType || 'quote');
    const docId = String(body.docId || '');
    const docNumber = String(body.docNumber || '');
    const recipient = body.recipient ? String(body.recipient) : undefined;

    await recordAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      action: channel === 'email' ? 'DOC_SHARED_EMAIL' : 'DOC_SHARED_WHATSAPP',
      targetType: docType === 'invoice' ? 'Invoice' : 'Quote',
      targetId: docId,
      req,
      metadata: { docNumber, recipient, mode: body.mode || 'link' },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
