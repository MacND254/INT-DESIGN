import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { sendStudioEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json().catch(() => ({}));
    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    const recipient = String(body.to || settings?.contactEmail || auth.session.email).trim();

    if (!recipient) {
      return NextResponse.json({ error: 'No recipient email specified.' }, { status: 400 });
    }

    const res = await sendStudioEmail({
      to: recipient,
      subject: `${settings?.studioName || 'Aurelia Interiors'} — SMTP Mail Gateway Test`,
      html: `
        <div style="font-family: sans-serif; padding: 24px; border: 1px solid #e4e4e7; border-radius: 8px;">
          <h2 style="color: #0A0A0A; margin-top: 0;">Mail Gateway Active</h2>
          <p>Your studio SMTP configuration is working correctly.</p>
          <p style="color: #71717A; font-size: 12px;">Sent at: ${new Date().toISOString()}</p>
        </div>
      `,
      text: `Mail Gateway Active. Sent at ${new Date().toISOString()}`,
    });

    if (!res.sent) {
      return NextResponse.json({ error: res.reason || 'SMTP gateway is not configured.' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: `Test email sent to ${recipient}` });
  } catch (err: any) {
    console.error('Test email error:', err);
    return NextResponse.json({ error: err.message || 'SMTP test failed.' }, { status: 500 });
  }
}
