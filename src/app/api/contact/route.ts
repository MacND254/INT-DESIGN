import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { sendStudioEmail } from '@/lib/mailer';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.'),
  phone: z.string().trim().min(6, 'Please enter a valid phone number.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  message: z.string().trim().min(10, 'Please include a brief project or inquiry message.'),
  website: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid form submission.' },
        { status: 400 }
      );
    }

    // Honeypot spam protection: silently accept without saving
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ success: true, message: 'Thank you for your inquiry.' });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        message: parsed.data.message,
        status: 'UNREAD',
      },
    });

    // Trigger admin email alert if SMTP is configured
    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    if (settings?.contactEmail) {
      try {
        await sendStudioEmail({
          to: settings.contactEmail,
          subject: `New Studio Inquiry from ${inquiry.name}`,
          html: `
            <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 8px; overflow: hidden;">
              <div style="background: #0A0A0A; color: #D4AF37; padding: 20px 24px;">
                <h2 style="margin: 0; font-size: 18px;">${settings.studioName} — New Inquiry</h2>
              </div>
              <div style="padding: 24px; color: #18181B; line-height: 1.6;">
                <p><strong>Name:</strong> ${inquiry.name}</p>
                <p><strong>Phone:</strong> ${inquiry.phone}</p>
                <p><strong>Email:</strong> ${inquiry.email}</p>
                <p><strong>Message:</strong></p>
                <blockquote style="background: #F5F2EB; padding: 12px 16px; border-left: 3px solid #D4AF37; margin: 8px 0;">
                  ${inquiry.message.replace(/\n/g, '<br/>')}
                </blockquote>
              </div>
            </div>
          `,
          text: `New inquiry from ${inquiry.name} (${inquiry.phone}, ${inquiry.email}):\n\n${inquiry.message}`,
        });
      } catch (mailErr) {
        console.warn('Inquiry saved, but admin email alert failed:', mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      id: inquiry.id,
      message: 'Your inquiry has been received. Our design concierge will respond shortly.',
    });
  } catch (err) {
    console.error('Contact submission error:', err);
    return NextResponse.json({ error: 'Failed to submit inquiry.' }, { status: 500 });
  }
}
